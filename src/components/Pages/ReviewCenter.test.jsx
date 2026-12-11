import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import ReviewCenter from "./ReviewCenter";
import { useAuth } from "../../auth/AuthContext";
import { getReviewDashboard, submitReviewAnswer } from "../../services/reviewService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/reviewService", () => ({ getReviewDashboard: jest.fn(), submitReviewAnswer: jest.fn() }));

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const fakeUser = { uid: "fake-student" };
const stats = { due: 2, learning: 2, mastered: 1, total: 3, mastery_percent: 33, next_review_at: null, weaknesses: [{ type: "vocab", label: "單字", count: 2 }] };
const items = [
    { id: "q1", source_type: "ai", source_title: "測試練習", material_type_label: "單字", question_text: "Fake question one?", options: ["cat", "dog"], mastery_goal: 3, correct_streak: 0 },
    { id: "q2", source_type: "assignment", source_title: "測試作業", material_type_label: "文法", question_text: "Fake question two?", options: ["is", "are"], mastery_goal: 3, correct_streak: 1 }
];

const renderPage = () => render(<MemoryRouter><ReviewCenter /></MemoryRouter>);
const sendButton = () => screen.getByRole("button", { name: /送出答案|批改中/ });

describe("ReviewCenter", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        useAuth.mockReturnValue({ firebaseUser: fakeUser, studentProfile: null });
        getReviewDashboard.mockResolvedValue({ stats, items });
        window.scrollTo = jest.fn();
        jest.spyOn(console, "error").mockImplementation(() => {});
    });
    afterEach(() => console.error.mockRestore());

    it("shows loading then the first question", async () => {
        const pending = deferred();
        getReviewDashboard.mockReturnValueOnce(pending.promise);
        renderPage();
        expect(screen.getByText("正在整理你的錯題")).toBeInTheDocument();
        await act(async () => pending.resolve({ stats, items }));
        expect(screen.getByRole("heading", { name: "Fake question one?" })).toBeInTheDocument();
        expect(screen.getByText("第 1 題／共 2 題")).toBeInTheDocument();
        expect(screen.getAllByText("單字").length).toBeGreaterThan(0);
    });

    it("load error shows message and the retry button reloads", async () => {
        getReviewDashboard.mockRejectedValueOnce(new Error("讀取失敗（測試）"));
        renderPage();
        expect(await screen.findByRole("heading", { name: "複習內容載入失敗" })).toBeInTheDocument();
        expect(screen.getByText("讀取失敗（測試）")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /重新整理/ }));
        expect(await screen.findByRole("heading", { name: "Fake question one?" })).toBeInTheDocument();
    });

    it("empty state (no mistakes) links to practice", async () => {
        getReviewDashboard.mockResolvedValue({ stats: { ...stats, total: 0, weaknesses: [] }, items: [] });
        useAuth.mockReturnValue({ firebaseUser: fakeUser, studentProfile: { membership: { is_active: true, effective_access: { features: { assignments: true } } } } });
        renderPage();
        expect(await screen.findByRole("heading", { name: "目前還沒有錯題" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "查看老師作業" })).toHaveAttribute("href", "/student/assignments");
    });

    it("all-done state shows next review date and falls back to dashboard link without access", async () => {
        getReviewDashboard.mockResolvedValue({ stats: { ...stats, next_review_at: "2026-12-12T01:00:00Z" }, items: [] });
        renderPage();
        expect(await screen.findByRole("heading", { name: "今天的複習完成了" })).toBeInTheDocument();
        expect(screen.getByText(/下一次預計在/)).toBeInTheDocument();
        expect(screen.getAllByRole("link", { name: "回我的進度" }).length).toBeGreaterThan(0);
    });

    it("submit is disabled until an option is chosen; double click submits ONCE with loading label", async () => {
        const pending = deferred();
        submitReviewAnswer.mockReturnValue(pending.promise);
        const events = jest.fn();
        window.addEventListener("ae:review-progress-updated", events);
        renderPage();
        await screen.findByRole("heading", { name: "Fake question one?" });
        expect(sendButton()).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: /cat/ }));
        expect(sendButton()).toBeEnabled();
        fireEvent.click(sendButton());
        fireEvent.click(sendButton());
        expect(sendButton()).toBeDisabled();
        expect(sendButton()).toHaveTextContent("批改中...");
        expect(screen.getByRole("button", { name: /dog/ })).toBeDisabled();
        expect(submitReviewAnswer).toHaveBeenCalledTimes(1);
        expect(submitReviewAnswer).toHaveBeenCalledWith(fakeUser, "q1", "cat");
        await act(async () => pending.resolve({ result: { is_correct: true, correct_answer: "cat", correct_streak: 1, mastered: false } }));
        expect(screen.getByText("答對了！")).toBeInTheDocument();
        expect(events).toHaveBeenCalledTimes(1);
        window.removeEventListener("ae:review-progress-updated", events);
    });

    it("submit rejection shows inline error and lets the student retry", async () => {
        submitReviewAnswer.mockRejectedValueOnce(new Error("網路錯誤（測試）"));
        renderPage();
        await screen.findByRole("heading", { name: "Fake question one?" });
        fireEvent.click(screen.getByRole("button", { name: /dog/ }));
        fireEvent.click(sendButton());
        expect(await screen.findByText("網路錯誤（測試）")).toBeInTheDocument();
        expect(sendButton()).toBeEnabled();
        expect(screen.getByRole("heading", { name: "Fake question one?" })).toBeInTheDocument();
        submitReviewAnswer.mockResolvedValueOnce({ result: { is_correct: false, correct_answer: "cat", correct_streak: 0 } });
        fireEvent.click(sendButton());
        expect(await screen.findByText("正確答案：cat")).toBeInTheDocument();
    });

    it("next / finish / refresh buttons move through the session", async () => {
        submitReviewAnswer
            .mockResolvedValueOnce({ result: { is_correct: true, correct_answer: "cat", correct_streak: 3, mastered: true } })
            .mockResolvedValueOnce({ result: { is_correct: true, correct_answer: "is", correct_streak: 2 } });
        renderPage();
        await screen.findByRole("heading", { name: "Fake question one?" });
        fireEvent.click(screen.getByRole("button", { name: /cat/ }));
        fireEvent.click(sendButton());
        expect(await screen.findByText("這一題已經掌握！")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "下一題" }));
        expect(screen.getByRole("heading", { name: "Fake question two?" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /is/ }));
        fireEvent.click(sendButton());
        fireEvent.click(await screen.findByRole("button", { name: "查看本次成果" }));
        expect(screen.getByRole("heading", { name: "今天這組複習完成！" })).toBeInTheDocument();
        expect(screen.getByText(/你答對了 2 \/ 2 題，並新掌握 1 題/)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /更新複習進度/ }));
        await waitFor(() => expect(getReviewDashboard).toHaveBeenCalledTimes(2));
        expect(await screen.findByRole("heading", { name: "Fake question one?" })).toBeInTheDocument();
    });

    it("unmount while loading does not crash", async () => {
        const pending = deferred();
        getReviewDashboard.mockReturnValue(pending.promise);
        const { unmount } = renderPage();
        unmount();
        await act(async () => pending.resolve({ stats, items }));
        expect(console.error).not.toHaveBeenCalled();
    });
});
