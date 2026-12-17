import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import SpeakingManualStandardEditor from "./SpeakingManualStandardEditor";
import {
    addManualStandardQuestion, deleteDraftSpeakingQuestion, generateSpeakingQuestionSetAudio, getSpeakingQuestionAudioPreview,
    reorderDraftSpeakingQuestions, updateManualStandardQuestion, updateSpeakingQuestionSetDraft
} from "../../services/speakingContentService";
import { toast } from "react-toastify";

jest.mock("../../services/speakingContentService", () => ({
    addManualStandardQuestion: jest.fn(), deleteDraftSpeakingQuestion: jest.fn(), generateSpeakingQuestionSetAudio: jest.fn(),
    getSpeakingQuestionAudioPreview: jest.fn(), reorderDraftSpeakingQuestions: jest.fn(), updateManualStandardQuestion: jest.fn(),
    updateSpeakingQuestionSetDraft: jest.fn()
}));
jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), success: jest.fn(), warning: jest.fn() } }));

const user = { uid: "admin-test" };
const questionSet = {
    id: 9, title: "測試關卡", topic: "學校", updated_at: "t1",
    speaking_questions: [
        { id: 2, sort_order: 2, model_answer: "I like dogs.", accepted_intents: ["I love dogs."] },
        { id: 1, sort_order: 1, model_answer: "Hello.", accepted_intents: [] }
    ]
};
const renderEditor = (props = {}) => render(<SpeakingManualStandardEditor firebaseUser={user} questionSet={questionSet} onChanged={jest.fn()} {...props} />);
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };

describe("SpeakingManualStandardEditor round2", () => {
    beforeEach(() => { jest.clearAllMocks(); window.confirm = jest.fn(() => true); });

    test("依排序顯示並帶入第一題；少於 3 題顯示提醒", () => {
        renderEditor();
        expect(screen.getByLabelText("完整朗讀句子")).toHaveValue("Hello.");
        expect(screen.getByText("發布前至少需要 3 題；目前有 2 題。")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "題目往前移" })).toBeDisabled();
    });

    test("儲存一題連點只送一次，成功後恢復並通知上層", async () => {
        const d = deferred();
        updateManualStandardQuestion.mockReturnValue(d.promise);
        const onChanged = jest.fn();
        renderEditor({ onChanged });
        fireEvent.change(screen.getByLabelText("其他可接受的完整說法（每行一項）"), { target: { value: " Hi. \n\n Hey. " } });
        const button = screen.getByRole("button", { name: /儲存這一題/ });
        fireEvent.click(button); fireEvent.click(button);
        expect(updateManualStandardQuestion).toHaveBeenCalledTimes(1);
        expect(updateManualStandardQuestion.mock.calls[0][1].question.accepted_full_responses).toEqual(["Hi.", "Hey."]);
        expect(button).toBeDisabled();
        await act(async () => d.resolve({ question_id: 1 }));
        expect(onChanged).toHaveBeenCalledWith(9);
        expect(button).not.toBeDisabled();
    });

    test("儲存失敗顯示錯誤並恢復", async () => {
        updateManualStandardQuestion.mockRejectedValue(new Error("句子太長"));
        renderEditor();
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /儲存這一題/ })); });
        expect(toast.error).toHaveBeenCalledWith("句子太長");
        expect(screen.getByRole("button", { name: /儲存這一題/ })).not.toBeDisabled();
    });

    test("空白句子不能儲存", () => {
        renderEditor();
        fireEvent.change(screen.getByLabelText("完整朗讀句子"), { target: { value: "   " } });
        expect(screen.getByRole("button", { name: /儲存這一題/ })).toBeDisabled();
    });

    test("新增一題送出新增 API", async () => {
        addManualStandardQuestion.mockResolvedValue({ question_id: 3 });
        renderEditor();
        fireEvent.click(screen.getByRole("button", { name: /新增一題/ }));
        expect(screen.getByText("新增題目")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("完整朗讀句子"), { target: { value: "Good morning." } });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /新增句子/ })); });
        expect(addManualStandardQuestion).toHaveBeenCalledWith(user, expect.objectContaining({ question_set_id: 9 }));
        expect(toast.success).toHaveBeenCalledWith("新句子已加入草稿");
    });

    test("往後移送出交換後的順序", async () => {
        reorderDraftSpeakingQuestions.mockResolvedValue({});
        renderEditor();
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "題目往後移" })); });
        expect(reorderDraftSpeakingQuestions).toHaveBeenCalledWith(user, 9, [2, 1]);
    });

    test("刪除先確認；取消就不刪", async () => {
        window.confirm = jest.fn(() => false);
        renderEditor();
        fireEvent.click(screen.getByRole("button", { name: /刪除這一題/ }));
        expect(window.confirm).toHaveBeenCalledWith("確定刪除第 1 題嗎？");
        expect(deleteDraftSpeakingQuestion).not.toHaveBeenCalled();
    });

    test("產生語音：處理中文字、部分失敗顯示警告", async () => {
        const d = deferred();
        generateSpeakingQuestionSetAudio.mockReturnValue(d.promise);
        renderEditor();
        fireEvent.click(screen.getByRole("button", { name: /產生／更新全部示範語音/ }));
        expect(screen.getByRole("button", { name: /準備語音中…/ })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: /準備語音中…/ }));
        expect(generateSpeakingQuestionSetAudio).toHaveBeenCalledTimes(1);
        await act(async () => d.resolve({ success: true, failed: 1, pending: 0 }));
        expect(toast.warning).toHaveBeenCalledWith("仍有 1 題語音尚未完成");
        expect(screen.getByRole("button", { name: /產生／更新全部示範語音/ })).not.toBeDisabled();
    });

    test("試聽成功顯示播放器；失敗顯示錯誤", async () => {
        getSpeakingQuestionAudioPreview.mockResolvedValueOnce({ audio_url: "https://audio.test/a.mp3" });
        const { container } = renderEditor();
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /試聽這一題/ })); });
        expect(container.querySelector("audio")).toHaveAttribute("src", "https://audio.test/a.mp3");
        getSpeakingQuestionAudioPreview.mockRejectedValueOnce(new Error(""));
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /試聽這一題/ })); });
        expect(toast.error).toHaveBeenCalledWith("請先產生示範語音");
    });

    test("儲存關卡資訊：空白不能存、成功顯示訊息", async () => {
        updateSpeakingQuestionSetDraft.mockResolvedValue({});
        renderEditor();
        fireEvent.change(screen.getByLabelText("主題分類"), { target: { value: " " } });
        expect(screen.getByRole("button", { name: /儲存關卡資訊/ })).toBeDisabled();
        fireEvent.change(screen.getByLabelText("主題分類"), { target: { value: "動物" } });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /儲存關卡資訊/ })); });
        expect(updateSpeakingQuestionSetDraft).toHaveBeenCalledWith(user, { question_set_id: 9, title: "測試關卡", topic: "動物" });
        expect(toast.success).toHaveBeenCalledWith("關卡名稱與主題已儲存");
    });

    test("儲存途中卸載不會崩潰", async () => {
        const d = deferred();
        updateManualStandardQuestion.mockReturnValue(d.promise);
        const view = renderEditor();
        fireEvent.click(screen.getByRole("button", { name: /儲存這一題/ }));
        view.unmount();
        await act(async () => d.resolve({ question_id: 1 }));
    });
});
