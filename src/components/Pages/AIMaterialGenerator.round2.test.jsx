import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import AIMaterialGenerator from "./AIMaterialGenerator";
import {
    generateAiMaterial, getAiMaterialHistory, getAiMaterialUsage, markAiMaterialReviewed, submitAiMaterialAttempt, updateAiMaterialFavorite
} from "../../services/aiMaterialService";

let mockAuth;
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => mockAuth }));
jest.mock("../../services/aiMaterialService", () => ({
    generateAiMaterial: jest.fn(), getAiMaterialHistory: jest.fn(), getAiMaterialUsage: jest.fn(),
    markAiMaterialReviewed: jest.fn(), submitAiMaterialAttempt: jest.fn(), updateAiMaterialFavorite: jest.fn()
}));
jest.mock("./ListeningTTSPlayer", () => () => <div>語音播放器</div>);

const firebaseUser = { uid: "student-test" };
const studentWithAi = { learner_type: "academy_student", membership: { effective_access: { features: { ai_materials: true }, plan_codes: ["academy_internal"] } } };
const usage = (overrides = {}) => ({ used: 0, limit: 2, remaining: 2, monthly_used: 0, monthly_limit: 30, monthly_remaining: 30, trial_used: 0, trial_limit: null, trial_remaining: null, role: "student", ...overrides });
const material = { id: 70, title: "測試教材", material_type: "reading", difficulty: "國小中年級", content: { title: "測試教材", passage: "Tom has a dog.", questions: [{ question: "What does Tom have?", options: ["A dog", "A cat"] }] }, progress: {} };
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };

const renderPage = async () => {
    const view = render(<MemoryRouter><AIMaterialGenerator /></MemoryRouter>);
    await act(async () => {});
    return view;
};
const generateButton = () => screen.getByRole("button", { name: /生成 閱讀理解|AI 正在製作教材/ });
const typeTopic = value => fireEvent.change(screen.getByLabelText("教材主題"), { target: { value } });

describe("AIMaterialGenerator round2", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        jest.useRealTimers();
        window.scrollTo = jest.fn();
        Element.prototype.scrollIntoView = jest.fn();
        jest.spyOn(console, "error").mockImplementation(() => {});
        mockAuth = { firebaseUser, role: "student", studentProfile: studentWithAi };
        getAiMaterialUsage.mockResolvedValue({ usage: usage() });
        getAiMaterialHistory.mockResolvedValue({ materials: [] });
    });
    afterEach(() => { console.error.mockRestore(); jest.useRealTimers(); });

    test("沒有主題時顯示中文提示，不呼叫生成", async () => {
        await renderPage();
        fireEvent.click(generateButton());
        expect(screen.getByText("請先輸入想練習的主題。")).toBeInTheDocument();
        expect(generateAiMaterial).not.toHaveBeenCalled();
    });

    test("快速連點生成只送一次；處理中停用並顯示文字；成功後恢復", async () => {
        const d = deferred();
        generateAiMaterial.mockReturnValue(d.promise);
        await renderPage();
        typeTopic("動物");
        fireEvent.click(generateButton());
        fireEvent.click(generateButton());
        fireEvent.click(generateButton());
        expect(generateAiMaterial).toHaveBeenCalledTimes(1);
        expect(generateButton()).toBeDisabled();
        expect(generateButton()).toHaveTextContent("AI 正在製作教材...");
        await act(async () => d.resolve({ material, usage: usage({ used: 1, remaining: 1 }) }));
        expect(screen.getByText("Tom has a dog.")).toBeInTheDocument();
        expect(generateButton()).not.toBeDisabled();
        expect(screen.getByText("今天已使用 1 / 2 次 · 成功生成才扣額度")).toBeInTheDocument();
    });

    test("後端回覆額度用完：顯示中文錯誤並停用生成", async () => {
        const quotaError = Object.assign(new Error("今天的 AI 教材生成額度已用完，明天 00:00 會重新獲得 2 次。"), { status: 429, usage: usage({ used: 2, remaining: 0 }) });
        generateAiMaterial.mockRejectedValue(quotaError);
        await renderPage();
        typeTopic("動物");
        await act(async () => { fireEvent.click(generateButton()); });
        expect(screen.getByText("今天的 AI 教材生成額度已用完，明天 00:00 會重新獲得 2 次。")).toBeInTheDocument();
        expect(generateButton()).toBeDisabled();
    });

    test("一般失敗：顯示錯誤並恢復按鈕可重試", async () => {
        generateAiMaterial.mockRejectedValueOnce(new Error("AI 連線暫時失敗，這次不會扣除額度，請稍後再試。"));
        await renderPage();
        typeTopic("動物");
        await act(async () => { fireEvent.click(generateButton()); });
        expect(screen.getByText(/AI 連線暫時失敗/)).toBeInTheDocument();
        expect(generateButton()).not.toBeDisabled();
    });

    test.each([
        [{ trial_limit: 7, trial_used: 7, trial_remaining: 0 }, /免費試用的 7 次/],
        [{ monthly_used: 30, monthly_remaining: 0 }, /本月的 30 次/],
        [{ used: 2, remaining: 0 }, /今天的 2 次/]
    ])("本機額度為 0 時停用按鈕，送出表單時顯示中文額度訊息 %#", async (patch, message) => {
        getAiMaterialUsage.mockResolvedValue({ usage: usage(patch) });
        await renderPage();
        typeTopic("動物");
        expect(generateButton()).toBeDisabled();
        fireEvent.submit(generateButton().closest("form"));
        expect(screen.getByText(message)).toBeInTheDocument();
        expect(generateAiMaterial).not.toHaveBeenCalled();
    });

    test.each([
        ["2026-12-31T15:59:59.500Z"],
        ["2027-02-28T16:00:00.000Z"],
        ["2028-02-29T15:00:00.000Z"]
    ])("倒數在月底、閏年邊界 %s 都不是 NaN", async iso => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date(iso));
        await renderPage();
        act(() => { jest.advanceTimersByTime(2000); });
        const rows = Array.from(document.querySelectorAll(".ai-quota-reset-row strong")).map(node => node.textContent);
        expect(rows).toHaveLength(2);
        rows.forEach(text => {
            expect(text).not.toMatch(/NaN|undefined|-/);
            expect(text).toMatch(/^(\d+ 天 )?\d{2}:\d{2}:\d{2}$/);
        });
    });

    test("沒有 AI 功能的學生只看到加購說明、不顯示生成表單", async () => {
        mockAuth = { firebaseUser, role: "student", studentProfile: { learner_type: "textbook_customer", membership: { effective_access: { features: {} } } } };
        await renderPage();
        expect(screen.getByRole("heading", { name: "AI 教材與發音練習" })).toBeInTheDocument();
        expect(screen.getByText(/合計每月 NT\$798/)).toBeInTheDocument();
        expect(screen.queryByLabelText("教材主題")).not.toBeInTheDocument();
        expect(screen.getByRole("link", { name: /查看會員方案/ })).toHaveAttribute("href", "/student/membership");
    });

    test("作答提交：未完成不能送；連點只送一次；失敗後可再送", async () => {
        getAiMaterialHistory.mockResolvedValue({ materials: [material] });
        markAiMaterialReviewed.mockResolvedValue({});
        await renderPage();
        fireEvent.click(screen.getByRole("button", { name: /我的教材/ }));
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始作答" })); });
        const submit = () => screen.getByRole("button", { name: /提交答案|批改中/ });
        expect(submit()).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: /A dog/ }));
        const d = deferred();
        submitAiMaterialAttempt.mockReturnValueOnce(d.promise);
        fireEvent.click(submit());
        fireEvent.click(submit());
        expect(submitAiMaterialAttempt).toHaveBeenCalledTimes(1);
        expect(submitAiMaterialAttempt).toHaveBeenCalledWith(firebaseUser, 70, ["A dog"]);
        await act(async () => d.reject(new Error("批改服務暫停")));
        expect(screen.getByText("批改服務暫停")).toBeInTheDocument();
        expect(submit()).not.toBeDisabled();
    });

    test("收藏連點只送一次", async () => {
        getAiMaterialHistory.mockResolvedValue({ materials: [material] });
        const d = deferred();
        updateAiMaterialFavorite.mockReturnValue(d.promise);
        await renderPage();
        fireEvent.click(screen.getByRole("button", { name: /我的教材/ }));
        fireEvent.click(screen.getByRole("button", { name: "加入收藏" }));
        fireEvent.click(screen.getByRole("button", { name: "加入收藏" }));
        expect(updateAiMaterialFavorite).toHaveBeenCalledTimes(1);
        await act(async () => d.resolve({ material: { is_favorite: true } }));
        expect(screen.getByRole("button", { name: "取消收藏" })).toBeInTheDocument();
    });

    test("生成途中離開頁面不會崩潰", async () => {
        const d = deferred();
        generateAiMaterial.mockReturnValue(d.promise);
        const view = await renderPage();
        typeTopic("動物");
        fireEvent.click(generateButton());
        view.unmount();
        await act(async () => d.resolve({ material, usage: usage({ used: 1, remaining: 1 }) }));
    });
});
