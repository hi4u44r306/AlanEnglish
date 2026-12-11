import React from "react";
import "@testing-library/jest-dom";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import ConversationPractice from "./ConversationPractice";
import { getConversationProgress, saveConversationProgress } from "../../services/learningActivityService";

let mockRole = "teacher";
const mockFirebaseUser = { uid: "u1", getIdToken: jest.fn() };
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => ({ firebaseUser: mockFirebaseUser, role: mockRole }) }));
jest.mock("../../services/learningActivityService", () => ({
    getConversationProgress: jest.fn(),
    saveConversationProgress: jest.fn()
}));

// ---- 瀏覽器語音／錄音 API 替身 ----
let recognitions;
let recorders;
let streams;
let audioContexts;
let getUserMedia;
let synth;
let rafIds;

class MockRecognition {
    constructor() {
        this.start = jest.fn();
        this.stop = jest.fn();
        this.abort = jest.fn();
        recognitions.push(this);
    }
}

class MockRecorder {
    constructor(stream) {
        this.stream = stream;
        this.state = "inactive";
        this.mimeType = "audio/webm";
        this.start = jest.fn(() => { this.state = "recording"; });
        // 真實瀏覽器的 onstop 是非同步觸發
        this.stop = jest.fn(() => {
            this.state = "inactive";
            Promise.resolve().then(() => {
                this.ondataavailable?.({ data: { size: 10 } });
                this.onstop?.();
            });
        });
        recorders.push(this);
    }
}

class MockAudioContext {
    constructor() {
        this.state = "running";
        this.close = jest.fn(() => Promise.resolve());
        this.createAnalyser = () => ({ fftSize: 0, getFloatTimeDomainData: jest.fn() });
        this.createMediaStreamSource = () => ({ connect: jest.fn() });
        audioContexts.push(this);
    }
}

const makeStream = () => {
    const track = { stop: jest.fn() };
    const stream = { track, getTracks: () => [track] };
    streams.push(stream);
    return stream;
};

const originals = {};
const setGlobal = (key, value) => {
    if (!(key in originals)) originals[key] = Object.getOwnPropertyDescriptor(window, key);
    Object.defineProperty(window, key, { configurable: true, writable: true, value });
};

const micButton = container => container.querySelector(".microphone-button");

const renderPage = async () => {
    let view;
    await act(async () => { view = render(<ConversationPractice />); });
    return view;
};

// 按麥克風並讓 getUserMedia 完成、語音辨識進入 onstart。
const startListening = async container => {
    await act(async () => { fireEvent.click(micButton(container)); });
    const recognition = recognitions.at(-1);
    act(() => recognition.onstart());
    return recognition;
};

describe("ConversationPractice audio and microphone edges", () => {
    beforeEach(() => {
        jest.useFakeTimers();
        mockRole = "teacher";
        recognitions = [];
        recorders = [];
        streams = [];
        audioContexts = [];
        rafIds = 0;
        getConversationProgress.mockReset().mockResolvedValue({ progress: null });
        saveConversationProgress.mockReset().mockResolvedValue({ ok: true });
        getUserMedia = jest.fn(() => Promise.resolve(makeStream()));
        synth = {
            speak: jest.fn(),
            cancel: jest.fn(),
            getVoices: jest.fn(() => []),
            addEventListener: jest.fn(),
            removeEventListener: jest.fn()
        };
        setGlobal("SpeechRecognition", MockRecognition);
        setGlobal("MediaRecorder", MockRecorder);
        setGlobal("AudioContext", MockAudioContext);
        setGlobal("speechSynthesis", synth);
        setGlobal("SpeechSynthesisUtterance", function Utterance(text) { this.text = text; });
        setGlobal("requestAnimationFrame", jest.fn(() => { rafIds += 1; return rafIds; }));
        setGlobal("cancelAnimationFrame", jest.fn());
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia } });
        URL.createObjectURL = jest.fn(() => "blob:recording");
        URL.revokeObjectURL = jest.fn();
        jest.spyOn(console, "warn").mockImplementation(() => { });
        jest.spyOn(console, "error").mockImplementation(() => { });
    });

    afterEach(() => {
        // 先卸載元件，再還原瀏覽器 API。
        cleanup();
        jest.useRealTimers();
        jest.restoreAllMocks();
        Object.entries(originals).forEach(([key, descriptor]) => {
            if (descriptor) Object.defineProperty(window, key, descriptor);
            else delete window[key];
            delete originals[key];
        });
        delete navigator.mediaDevices;
    });

    describe("朗讀題目（speechSynthesis）", () => {
        it("連按 Listen 會先取消上一段朗讀，不會疊在一起", async () => {
            await renderPage();
            const listen = screen.getByRole("button", { name: "🔊 Listen" });
            fireEvent.click(listen);
            fireEvent.click(listen);
            expect(synth.speak).toHaveBeenCalledTimes(2);
            expect(synth.cancel).toHaveBeenCalledTimes(2);
            expect(synth.cancel.mock.invocationCallOrder[1]).toBeLessThan(synth.speak.mock.invocationCallOrder[1]);
            expect(synth.speak.mock.calls[0][0].text).toBe("Hi! Nice to meet you. What's your name?");
        });

        it("不支援朗讀時顯示說明，仍可作答", async () => {
            setGlobal("speechSynthesis", undefined);
            await renderPage();
            fireEvent.click(screen.getByRole("button", { name: "🔊 Listen" }));
            expect(screen.getByText(/這個瀏覽器目前不支援文字朗讀/)).toBeInTheDocument();
            expect(screen.getByLabelText("或直接輸入英文回答")).toBeEnabled();
        });

        it("regression: 朗讀中按 Continue 換到下一題，會停掉上一題的朗讀", async () => {
            await renderPage();
            fireEvent.click(screen.getByRole("button", { name: "🔊 Listen" }));
            fireEvent.change(screen.getByLabelText("或直接輸入英文回答"), { target: { value: "My name is Kevin." } });
            fireEvent.click(screen.getByRole("button", { name: "Check" }));
            synth.cancel.mockClear();
            fireEvent.click(screen.getByRole("button", { name: "Continue Conversation →" }));
            expect(screen.getByRole("heading", { name: "How old are you?" })).toBeInTheDocument();
            expect(synth.cancel).toHaveBeenCalled();
        });

        it("離開頁面會取消朗讀並移除 voiceschanged 監聽", async () => {
            const view = await renderPage();
            fireEvent.click(screen.getByRole("button", { name: "🔊 Listen" }));
            synth.cancel.mockClear();
            view.unmount();
            expect(synth.cancel).toHaveBeenCalled();
            expect(synth.removeEventListener).toHaveBeenCalledWith("voiceschanged", expect.any(Function));
        });
    });

    describe("錄音與語音辨識", () => {
        it("開始收音會開麥克風、錄音並啟動音量表與計時器", async () => {
            const { container } = await renderPage();
            const recognition = await startListening(container);
            expect(getUserMedia).toHaveBeenCalledTimes(1);
            expect(recorders[0].start).toHaveBeenCalled();
            expect(recognition.start).toHaveBeenCalled();
            expect(audioContexts).toHaveLength(1);
            expect(window.requestAnimationFrame).toHaveBeenCalled();
            expect(screen.getByText("Listening... start speaking")).toBeInTheDocument();
            expect(screen.getByLabelText("或直接輸入英文回答")).toBeDisabled();
        });

        it("按停止會停止辨識、錄音、麥克風、音量表", async () => {
            const { container } = await renderPage();
            const recognition = await startListening(container);
            await act(async () => { fireEvent.click(micButton(container)); });
            await act(async () => { await Promise.resolve(); });
            expect(recognition.stop).toHaveBeenCalled();
            expect(recorders[0].stop).toHaveBeenCalled();
            expect(streams[0].track.stop).toHaveBeenCalled();
            expect(audioContexts[0].close).toHaveBeenCalled();
            expect(window.cancelAnimationFrame).toHaveBeenCalled();
            expect(jest.getTimerCount()).toBe(0);
            // 重複按「我說完了」不會再觸發第二次停止
            expect(screen.queryByRole("button", { name: /我說完了/ })).not.toBeInTheDocument();
            expect(recognition.stop).toHaveBeenCalledTimes(1);
        });

        it("收音中離開頁面：辨識中止、麥克風關閉、計時器與動畫清除、朗讀取消", async () => {
            const view = await renderPage();
            const recognition = await startListening(view.container);
            expect(jest.getTimerCount()).toBe(2);
            view.unmount();
            expect(recognition.abort).toHaveBeenCalled();
            expect(recorders[0].stop).toHaveBeenCalled();
            expect(streams[0].track.stop).toHaveBeenCalled();
            expect(audioContexts[0].close).toHaveBeenCalled();
            expect(window.cancelAnimationFrame).toHaveBeenCalled();
            expect(synth.cancel).toHaveBeenCalled();
            expect(jest.getTimerCount()).toBe(0);
        });

        it("regression: 錄音檔在離開頁面後才產生時，不留下未釋放的 blob 網址", async () => {
            const view = await renderPage();
            await startListening(view.container);
            view.unmount();
            await act(async () => { await Promise.resolve(); await Promise.resolve(); });
            const created = URL.createObjectURL.mock.results.map(result => result.value);
            created.forEach(url => expect(URL.revokeObjectURL).toHaveBeenCalledWith(url));
        });

        it("regression: 等待麥克風權限時連點麥克風，只開一次麥克風與辨識", async () => {
            let resolveMic;
            getUserMedia.mockImplementation(() => new Promise(resolve => { resolveMic = resolve; }));
            const { container } = await renderPage();
            fireEvent.click(micButton(container));
            fireEvent.click(micButton(container));
            fireEvent.click(micButton(container));
            await act(async () => { resolveMic(makeStream()); await Promise.resolve(); });
            expect(getUserMedia).toHaveBeenCalledTimes(1);
            expect(recognitions).toHaveLength(1);
            expect(recorders).toHaveLength(1);
        });

        it("regression: 等待麥克風權限時離開頁面，權限回來後立刻關麥克風、不啟動辨識", async () => {
            let resolveMic;
            getUserMedia.mockImplementation(() => new Promise(resolve => { resolveMic = resolve; }));
            const view = await renderPage();
            fireEvent.click(micButton(view.container));
            view.unmount();
            const stream = makeStream();
            await act(async () => { resolveMic(stream); await Promise.resolve(); });
            expect(stream.track.stop).toHaveBeenCalled();
            expect(recognitions).toHaveLength(0);
            expect(recorders.filter(recorder => recorder.state === "recording")).toHaveLength(0);
        });

        it("麥克風權限被拒：仍可嘗試語音辨識，辨識也被拒時顯示錯誤且按鈕恢復", async () => {
            getUserMedia.mockRejectedValue(Object.assign(new Error("denied"), { name: "NotAllowedError" }));
            const { container } = await renderPage();
            await act(async () => { fireEvent.click(micButton(container)); });
            const recognition = recognitions[0];
            expect(recorders).toHaveLength(0);
            act(() => recognition.onstart());
            act(() => recognition.onerror({ error: "not-allowed" }));
            act(() => recognition.onend());
            expect(screen.getByText("麥克風或語音辨識權限被拒絕，請允許權限後再試。")).toBeInTheDocument();
            expect(micButton(container)).toBeEnabled();
            expect(micButton(container)).toHaveTextContent("🎤");
            expect(screen.getByLabelText("或直接輸入英文回答")).toBeEnabled();
            expect(jest.getTimerCount()).toBe(0);
        });

        it("語音辨識無法啟動時顯示錯誤並關閉麥克風", async () => {
            const { container } = await renderPage();
            const original = MockRecognition.prototype;
            setGlobal("SpeechRecognition", class extends MockRecognition {
                constructor() {
                    super();
                    this.start = jest.fn(() => { throw new Error("InvalidStateError"); });
                }
            });
            expect(original).toBeDefined();
            await act(async () => { fireEvent.click(micButton(container)); });
            expect(screen.getByText("語音辨識無法啟動，請稍後再試或使用文字輸入。")).toBeInTheDocument();
            await act(async () => { await Promise.resolve(); await Promise.resolve(); });
            expect(streams[0].track.stop).toHaveBeenCalled();
            expect(micButton(container)).toHaveTextContent("🎤");
        });

        it("6 秒沒聽到聲音會自動結束並提示", async () => {
            const { container } = await renderPage();
            const recognition = await startListening(container);
            act(() => { jest.advanceTimersByTime(6000); });
            await act(async () => { await Promise.resolve(); });
            expect(screen.getByText("我還沒聽到你的聲音。靠近一點麥克風再試一次。")).toBeInTheDocument();
            expect(recognition.stop).toHaveBeenCalled();
            expect(streams[0].track.stop).toHaveBeenCalled();
        });

        it("辨識結果結束後只評分一次，答對後麥克風停用", async () => {
            mockRole = "student";
            const { container } = await renderPage();
            const recognition = await startListening(container);
            act(() => recognition.onresult({ resultIndex: 0, results: [Object.assign([{ transcript: "My name is Kevin" }], { isFinal: true })] }));
            act(() => recognition.onend());
            act(() => recognition.onend());
            await act(async () => { jest.advanceTimersByTime(100); });
            expect(screen.getByText("Answer understood!")).toBeInTheDocument();
            expect(saveConversationProgress).toHaveBeenCalledTimes(1);
            expect(micButton(container)).toBeDisabled();
        });
    });

    describe("文字作答與雲端服務", () => {
        it("連按 Check／Enter 只送出一次進度", async () => {
            mockRole = "student";
            await renderPage();
            const input = screen.getByLabelText("或直接輸入英文回答");
            fireEvent.change(input, { target: { value: "My name is Kevin." } });
            fireEvent.keyDown(input, { key: "Enter" });
            fireEvent.keyDown(input, { key: "Enter" });
            await act(async () => { });
            expect(saveConversationProgress).toHaveBeenCalledTimes(1);
            expect(screen.getByRole("button", { name: "Check" })).toBeDisabled();
        });

        it("進度儲存失敗會顯示同步失敗，仍可繼續練習", async () => {
            mockRole = "student";
            saveConversationProgress.mockRejectedValue(new Error("network"));
            await renderPage();
            fireEvent.change(screen.getByLabelText("或直接輸入英文回答"), { target: { value: "My name is Kevin." } });
            await act(async () => { fireEvent.click(screen.getByRole("button", { name: "Check" })); });
            expect(screen.getByText("雲端同步暫時失敗，請保持網路連線。")).toBeInTheDocument();
            fireEvent.click(screen.getByRole("button", { name: "Continue Conversation →" }));
            expect(screen.getByRole("heading", { name: "How old are you?" })).toBeInTheDocument();
        });

        it("讀取進度失敗會顯示訊息，不會卡在載入畫面", async () => {
            mockRole = "student";
            getConversationProgress.mockRejectedValue(new Error("offline"));
            await renderPage();
            expect(screen.queryByText(/正在從 Alan English/)).not.toBeInTheDocument();
            expect(screen.getByText(/雲端進度暫時讀取失敗/)).toBeInTheDocument();
            expect(screen.getByLabelText("或直接輸入英文回答")).toBeEnabled();
        });

        it("讀取進度途中離開頁面，晚到的結果不會報錯", async () => {
            mockRole = "student";
            let resolveLoad;
            getConversationProgress.mockImplementation(() => new Promise(resolve => { resolveLoad = resolve; }));
            const view = render(<ConversationPractice />);
            expect(screen.getByText(/正在從 Alan English/)).toBeInTheDocument();
            view.unmount();
            await act(async () => resolveLoad({ progress: { current_step: 2, mode: "explorer" } }));
            expect(console.error).not.toHaveBeenCalled();
        });

        it("regression: 從頭開始會停止朗讀與收音", async () => {
            const { container } = await renderPage();
            fireEvent.click(screen.getByRole("button", { name: "🔊 Listen" }));
            const recognition = await startListening(container);
            synth.cancel.mockClear();
            fireEvent.click(screen.getByRole("button", { name: "從頭開始" }));
            const dialog = screen.getByRole("alertdialog");
            const confirm = Array.from(dialog.querySelectorAll("button")).at(-1);
            await act(async () => { fireEvent.click(confirm); });
            expect(recognition.abort).toHaveBeenCalled();
            expect(streams[0].track.stop).toHaveBeenCalled();
            expect(synth.cancel).toHaveBeenCalled();
            expect(jest.getTimerCount()).toBe(0);
        });
    });
});
