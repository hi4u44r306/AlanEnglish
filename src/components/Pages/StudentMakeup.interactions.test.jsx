import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import StudentMakeup from "./StudentMakeup";
import { useAuth } from "../../auth/AuthContext";
import { completeMakeupItem, getStudentMakeups } from "../../services/attendanceService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/attendanceService", () => ({ completeMakeupItem: jest.fn(), getStudentMakeups: jest.fn() }));

const LocationProbe = () => {
    const location = useLocation();
    return <output aria-label="目前路徑">{location.pathname}{location.search}</output>;
};
const path = () => screen.getByLabelText("目前路徑").textContent;

const session = items => ({ id: 1, session_date: "2026-12-01", status: "absent", note: "記得補", items });
const video = { id: 11, item_type: "video", title: "Unit 3 影片", video_url: "https://www.youtube.com/watch?v=abcdefghijk", start_seconds: 30, end_seconds: 90, self_markable: true, done: false };
const externalVideo = { id: 12, item_type: "video", title: "外部影片", video_url: "https://example.com/v.mp4", self_markable: true, done: false };
const listening = { id: 13, item_type: "listening", title: "Track 5", book_code: "Workbook 1", track_id: "t/5", self_markable: false, done: false };
const homework = { id: 14, item_type: "assignment", title: "第 3 課作業", task_key: "a&b", self_markable: true, done: false };

// 補課 is academy-only (round2), so the default test student is an enrolled academy student.
const academyAuth = {
    firebaseUser: { uid: "s1" },
    studentProfile: { learner_type: "academy_student", membership: { is_active: true, effective_access: { features: { assignments: true } } } }
};

const renderPage = items => {
    useAuth.mockReturnValue(academyAuth);
    getStudentMakeups.mockResolvedValue({ sessions: [session(items)] });
    return render(<MemoryRouter initialEntries={["/student/makeup"]}><StudentMakeup /><LocationProbe /></MemoryRouter>);
};

beforeEach(() => {
    jest.clearAllMocks();
    completeMakeupItem.mockResolvedValue({ success: true });
});

describe("StudentMakeup buttons", () => {
    it("看影片 opens and closes the embedded video; 我看完了 only appears after opening", async () => {
        renderPage([video]);
        const open = await screen.findByRole("button", { name: /看影片/ });
        expect(screen.queryByRole("button", { name: "我看完了" })).not.toBeInTheDocument();
        fireEvent.click(open);
        expect(open).toHaveAttribute("aria-expanded", "true");
        expect(screen.getByTitle("Unit 3 影片")).toHaveAttribute("src", expect.stringContaining("youtube-nocookie.com/embed/abcdefghijk"));
        expect(screen.getByRole("link", { name: "影片打不開？改到 YouTube 觀看" })).toHaveAttribute("href", "https://www.youtube.com/watch?v=abcdefghijk&t=30s");
        fireEvent.click(screen.getByRole("button", { name: "收起影片" }));
        expect(screen.queryByTitle("Unit 3 影片")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "我看完了" })).toBeInTheDocument();
    });

    it("a non-YouTube video opens in a new tab and then unlocks 我看完了", async () => {
        renderPage([externalVideo]);
        const link = await screen.findByRole("link", { name: "開啟影片" });
        expect(link).toHaveAttribute("target", "_blank");
        expect(link).toHaveAttribute("rel", expect.stringContaining("noopener"));
        fireEvent.click(link);
        expect(screen.getByRole("button", { name: "我看完了" })).toBeInTheDocument();
    });

    it("我看完了 asks first; 取消 closes the dialog without saving", async () => {
        renderPage([video]);
        fireEvent.click(await screen.findByRole("button", { name: /看影片/ }));
        fireEvent.click(screen.getByRole("button", { name: "我看完了" }));
        const dialog = screen.getByRole("alertdialog");
        expect(dialog).toHaveTextContent("確定已經看完「Unit 3 影片」了嗎？");
        expect(within(dialog).getByRole("button", { name: "取消" })).toHaveFocus();
        fireEvent.click(within(dialog).getByRole("button", { name: "取消" }));
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        expect(completeMakeupItem).not.toHaveBeenCalled();
    });

    it("confirming saves the item and shows 已完成", async () => {
        renderPage([homework]);
        fireEvent.click(await screen.findByRole("button", { name: "我完成了" }));
        fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "我完成了" }));
        await waitFor(() => expect(completeMakeupItem).toHaveBeenCalledWith({ uid: "s1" }, 14));
        expect(await screen.findByText("已完成")).toBeInTheDocument();
        expect(screen.getByText("1／1")).toBeInTheDocument();
    });

    it("a failed save shows the error and 重新整理 reloads", async () => {
        completeMakeupItem.mockRejectedValueOnce(new Error("儲存失敗"));
        renderPage([homework]);
        fireEvent.click(await screen.findByRole("button", { name: "我完成了" }));
        fireEvent.click(within(screen.getByRole("alertdialog")).getByRole("button", { name: "我完成了" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("儲存失敗");
        fireEvent.click(screen.getByRole("button", { name: "重新整理" }));
        await waitFor(() => expect(getStudentMakeups).toHaveBeenCalledTimes(2));
    });

    it("去聽這個音檔 opens the book at the right track", async () => {
        renderPage([listening]);
        fireEvent.click(await screen.findByRole("link", { name: "去聽這個音檔" }));
        expect(path()).toBe("/student/books/Workbook%201?resume=t%2F5");
        expect(screen.queryByRole("button", { name: "我完成了" })).not.toBeInTheDocument();
    });

    it("去寫這份作業 opens the assignment task, and 回到作業 goes to the assignments page", async () => {
        renderPage([homework]);
        fireEvent.click(await screen.findByRole("link", { name: "去寫這份作業" }));
        expect(path()).toBe("/student/assignments?task=a%26b");
    });

    it("回到作業 navigates to assignments", async () => {
        renderPage([]);
        getStudentMakeups.mockResolvedValue({ sessions: [] });
        fireEvent.click(await screen.findByRole("link", { name: "回到作業" }));
        expect(path()).toBe("/student/assignments");
    });

    it("an empty list says there is nothing to make up", async () => {
        useAuth.mockReturnValue(academyAuth);
        getStudentMakeups.mockResolvedValue({ sessions: [] });
        render(<MemoryRouter><StudentMakeup /></MemoryRouter>);
        expect(await screen.findByText("最近 60 天沒有缺席或請假的課。")).toBeInTheDocument();
    });

    it("items that cannot be opened show a hint instead of a dead button", async () => {
        renderPage([{ ...listening, id: 21, book_code: null }, { ...homework, id: 22, task_key: null, self_markable: false }]);
        expect(await screen.findByText("這個音檔目前無法開啟，請問老師。")).toBeInTheDocument();
        expect(screen.getByText("這份作業已經收回，不用補。")).toBeInTheDocument();
    });
});
