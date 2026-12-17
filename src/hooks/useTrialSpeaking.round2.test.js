import { act, renderHook } from "@testing-library/react";
import useTrialSpeaking from "./useTrialSpeaking";
import { retainLocalSpeakingRecognizer } from "../services/localSpeakingRecognizer";
import { convertAudioBlobToWav } from "../utils/audioWav";

jest.mock("../services/localSpeakingRecognizer", () => ({ retainLocalSpeakingRecognizer: jest.fn() }));
jest.mock("../utils/audioWav", () => ({ convertAudioBlobToWav: jest.fn() }));

const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });

function fakeStream() {
    const track = { stop: jest.fn(), readyState: "live" };
    track.stop.mockImplementation(() => { track.readyState = "ended"; });
    return { track, getTracks: () => [track] };
}

describe("useTrialSpeaking (round 2)", () => {
    let recognizer, lease, recorders, streams, originalMediaDevices;
    beforeEach(() => {
        jest.useFakeTimers();
        recognizer = { ready: true, prepare: jest.fn(() => Promise.resolve()), transcribe: jest.fn(() => Promise.resolve({ recognizedText: "Apple " })) };
        lease = { recognizer, release: jest.fn() };
        retainLocalSpeakingRecognizer.mockReturnValue(lease);
        convertAudioBlobToWav.mockResolvedValue(new Blob(["wav"]));
        recorders = [];
        streams = [];
        window.MediaRecorder = class {
            constructor(stream) { this.stream = stream; this.state = "inactive"; this.mimeType = "audio/webm"; recorders.push(this); }
            start() { this.state = "recording"; }
            stop = jest.fn(() => {
                if (this.state === "inactive") return;
                this.state = "inactive";
                // Browsers deliver the last chunk and the stop event asynchronously.
                Promise.resolve().then(() => { this.ondataavailable?.({ data: new Blob(["voice"]) }); this.onstop?.(); });
            });
        };
        originalMediaDevices = navigator.mediaDevices;
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: jest.fn(() => { const stream = fakeStream(); streams.push(stream); return Promise.resolve(stream); }) } });
    });
    afterEach(() => {
        jest.useRealTimers();
        delete window.MediaRecorder;
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: originalMediaDevices });
    });

    it("records, stops the microphone when the child taps stop, and accepts the expected word", async () => {
        const { result } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        expect(result.current.status).toBe("recording");
        expect(streams[0].track.readyState).toBe("live");

        act(() => { result.current.stop(); });
        await flush();
        expect(streams[0].track.stop).toHaveBeenCalled();
        expect(result.current.status).toBe("correct");
        expect(result.current.heard).toBe("Apple");
    });

    it("stops the microphone on its own after six seconds", async () => {
        const { result } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        await act(async () => { jest.advanceTimersByTime(6000); });
        await flush();
        expect(recorders[0].stop).toHaveBeenCalled();
        expect(streams[0].track.stop).toHaveBeenCalled();
    });

    it("leaving the page while recording turns the microphone off and releases the recognizer", async () => {
        const { result, unmount } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        unmount();
        await flush();
        expect(recorders[0].stop).toHaveBeenCalled();
        expect(streams[0].track.stop).toHaveBeenCalled();
        expect(lease.release).toHaveBeenCalled();
        expect(recognizer.transcribe).not.toHaveBeenCalled();
    });

    it("leaving while the permission prompt is open stops the stream that arrives afterwards", async () => {
        let grant;
        navigator.mediaDevices.getUserMedia.mockImplementation(() => new Promise(resolve => { grant = resolve; }));
        const { result, unmount } = renderHook(() => useTrialSpeaking());
        let pending;
        act(() => { pending = result.current.start("apple"); });
        await flush();
        unmount();
        const late = fakeStream();
        await act(async () => { grant(late); await pending; });
        expect(late.track.stop).toHaveBeenCalled();
        expect(recorders).toHaveLength(0);
    });

    it("a double tap during the permission prompt leaves only one microphone stream open", async () => {
        const grants = [];
        navigator.mediaDevices.getUserMedia.mockImplementation(() => new Promise(resolve => grants.push(resolve)));
        const { result } = renderHook(() => useTrialSpeaking());
        let first, second;
        act(() => { first = result.current.start("apple"); });
        act(() => { second = result.current.start("apple"); });
        await flush();
        const a = fakeStream(), b = fakeStream();
        await act(async () => { grants[0](a); grants[1]?.(b); await first; await second; });
        expect(a.track.stop).toHaveBeenCalled();
        expect(b.track.stop).not.toHaveBeenCalled();
        expect(recorders).toHaveLength(1);
        expect(result.current.status).toBe("recording");
    });

    it("explains a denied microphone permission and leaves the hook ready to try again", async () => {
        navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(Object.assign(new Error("Permission denied"), { name: "NotAllowedError" }));
        const { result } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        expect(result.current.status).toBe("error");
        expect(result.current.message).toMatch("沒有麥克風權限");
        await act(async () => { await result.current.start("apple"); });
        expect(result.current.status).toBe("recording");
    });

    it("says recording is unsupported when the browser has no MediaRecorder", async () => {
        delete window.MediaRecorder;
        const { result } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        expect(result.current.status).toBe("error");
        expect(result.current.message).toMatch("不能錄音");
        expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
    });

    it("a recognition error becomes a retry message and the microphone is already off", async () => {
        recognizer.transcribe.mockRejectedValueOnce(new Error("辨識失敗，請再說一次。"));
        const { result } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        act(() => { result.current.stop(); });
        await flush();
        expect(result.current.status).toBe("error");
        expect(result.current.message).toBe("辨識失敗，請再說一次。");
        expect(streams[0].track.stop).toHaveBeenCalled();
    });

    it("a recognizer that fails to prepare reports the error without opening the microphone", async () => {
        recognizer.ready = false;
        recognizer.prepare.mockRejectedValueOnce(new Error("模型下載失敗"));
        const { result } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        expect(result.current.status).toBe("error");
        expect(result.current.message).toBe("模型下載失敗");
        expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
    });

    it("a late recognition result from before reset does not overwrite the new question", async () => {
        let answer;
        recognizer.transcribe.mockImplementationOnce(() => new Promise(resolve => { answer = resolve; }));
        const { result } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        act(() => { result.current.stop(); });
        await flush();
        expect(result.current.status).toBe("checking");
        act(() => { result.current.reset(); });
        await act(async () => { answer({ recognizedText: "apple" }); await Promise.resolve(); });
        expect(result.current.status).toBe("idle");
        expect(result.current.heard).toBe("");
    });

    it("reset while recording stops the microphone without judging the recording", async () => {
        const { result } = renderHook(() => useTrialSpeaking());
        await act(async () => { await result.current.start("apple"); });
        act(() => { result.current.reset(); });
        await flush();
        expect(streams[0].track.stop).toHaveBeenCalled();
        expect(recognizer.transcribe).not.toHaveBeenCalled();
        expect(result.current.status).toBe("idle");
    });
});
