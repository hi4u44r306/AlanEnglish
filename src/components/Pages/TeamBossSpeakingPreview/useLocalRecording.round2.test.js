import { act, renderHook } from "@testing-library/react";
import useLocalRecording from "./useLocalRecording";

const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); });
function fakeStream() {
    const track = { stop: jest.fn() };
    return { track, getTracks: () => [track] };
}

describe("useLocalRecording (Boss preview, round 2)", () => {
    let recorders, streams, originalMediaDevices;
    beforeEach(() => {
        recorders = [];
        streams = [];
        window.MediaRecorder = class {
            constructor(stream) { this.stream = stream; this.state = "inactive"; this.mimeType = "audio/webm"; recorders.push(this); }
            start() { this.state = "recording"; }
            stop = jest.fn(() => {
                if (this.state === "inactive") return;
                this.state = "inactive";
                Promise.resolve().then(() => { this.ondataavailable?.({ data: new Blob(["voice"]) }); this.onstop?.(); });
            });
        };
        originalMediaDevices = navigator.mediaDevices;
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: jest.fn(() => { const s = fakeStream(); streams.push(s); return Promise.resolve(s); }) } });
        URL.createObjectURL = jest.fn(() => "blob:recording");
        URL.revokeObjectURL = jest.fn();
        window.speechSynthesis = { cancel: jest.fn(), speak: jest.fn(), getVoices: jest.fn(() => []) };
        window.SpeechSynthesisUtterance = function SpeechSynthesisUtterance(text) { this.text = text; };
    });
    afterEach(() => {
        delete window.MediaRecorder;
        delete window.speechSynthesis;
        delete window.SpeechSynthesisUtterance;
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: originalMediaDevices });
        Object.defineProperty(document, "hidden", { configurable: true, value: false });
    });

    it("records, stops the microphone on stop and offers playback", async () => {
        const { result } = renderHook(() => useLocalRecording("q1"));
        await act(async () => { await result.current.start(); });
        expect(result.current.phase).toBe("recording");
        act(() => { result.current.stop(); });
        expect(result.current.phase).toBe("stopping");
        await flush();
        expect(streams[0].track.stop).toHaveBeenCalled();
        expect(result.current.phase).toBe("recorded");
        expect(result.current.url).toBe("blob:recording");
        expect(result.current.blob).toBeInstanceOf(Blob);
    });

    it("unmounting while recording turns the microphone off and stops speech", async () => {
        const { result, unmount } = renderHook(() => useLocalRecording("q1"));
        await act(async () => { await result.current.start(); });
        unmount();
        await flush();
        expect(recorders[0].stop).toHaveBeenCalled();
        expect(streams[0].track.stop).toHaveBeenCalled();
        expect(window.speechSynthesis.cancel).toHaveBeenCalled();
    });

    it("moving to another question discards the old recording and frees its blob URL", async () => {
        const { result, rerender } = renderHook(({ scope }) => useLocalRecording(scope), { initialProps: { scope: "q1" } });
        await act(async () => { await result.current.start(); });
        act(() => { result.current.stop(); });
        await flush();
        rerender({ scope: "q2" });
        expect(URL.revokeObjectURL).toHaveBeenCalledWith("blob:recording");
        expect(result.current.phase).toBe("idle");
        expect(result.current.blob).toBeNull();
    });

    it("cancel during the permission prompt stops the stream that arrives later", async () => {
        let grant;
        navigator.mediaDevices.getUserMedia.mockImplementationOnce(() => new Promise(resolve => { grant = resolve; }));
        const { result } = renderHook(() => useLocalRecording("q1"));
        let pending;
        act(() => { pending = result.current.start(); });
        expect(result.current.phase).toBe("permission");
        act(() => { result.current.cancel(); });
        expect(result.current.phase).toBe("idle");
        const late = fakeStream();
        await act(async () => { grant(late); await pending; });
        expect(late.track.stop).toHaveBeenCalled();
        expect(recorders).toHaveLength(0);
    });

    it("switching to another tab during recording turns the microphone off", async () => {
        const { result } = renderHook(() => useLocalRecording("q1"));
        await act(async () => { await result.current.start(); });
        Object.defineProperty(document, "hidden", { configurable: true, value: true });
        act(() => { document.dispatchEvent(new Event("visibilitychange")); });
        expect(streams[0].track.stop).toHaveBeenCalled();
        expect(result.current.phase).toBe("idle");
    });

    it("a denied microphone shows a retry message and costs no heart", async () => {
        navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(Object.assign(new Error("denied"), { name: "NotAllowedError" }));
        const { result } = renderHook(() => useLocalRecording("q1"));
        await act(async () => { await result.current.start(); });
        expect(result.current.phase).toBe("idle");
        expect(result.current.message).toMatch("麥克風無法使用或沒有允許");
    });

    it("a recorder error mid-recording releases the microphone", async () => {
        const { result } = renderHook(() => useLocalRecording("q1"));
        await act(async () => { await result.current.start(); });
        act(() => { recorders[0].onerror(); });
        await flush();
        expect(streams[0].track.stop).toHaveBeenCalled();
        expect(result.current.phase).toBe("idle");
        expect(result.current.message).toMatch("錄音中斷");
    });

    it("listen without a local English voice explains instead of doing nothing", () => {
        const { result } = renderHook(() => useLocalRecording("q1"));
        act(() => { result.current.listen("I like apples."); });
        expect(window.speechSynthesis.speak).not.toHaveBeenCalled();
        expect(result.current.message).toMatch("沒有本機英文語音");
    });

    it("listen with a local English voice cancels any earlier sentence before speaking", () => {
        window.speechSynthesis.getVoices.mockReturnValue([{ localService: true, lang: "en-US" }]);
        const { result } = renderHook(() => useLocalRecording("q1"));
        act(() => { result.current.listen("I like apples."); });
        act(() => { result.current.listen("I like apples."); });
        expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(2);
        const order = window.speechSynthesis.cancel.mock.invocationCallOrder.at(-1);
        expect(order).toBeLessThan(window.speechSynthesis.speak.mock.invocationCallOrder.at(-1));
    });
});
