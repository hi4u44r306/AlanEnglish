import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import SpeakingPronunciationRecorder from "./SpeakingPronunciationRecorder";
import { SpeakingActivityContext } from "./SpeakingActivityContext";
import { submitSpeakingPronunciationAttempt } from "../../services/pronunciationCoachService";
import { convertAudioBlobToWav } from "../../utils/audioWav";
import { retainLocalSpeakingRecognizer } from "../../services/localSpeakingRecognizer";

jest.mock("../../services/localSpeakingRecognizer", () => ({ retainLocalSpeakingRecognizer: jest.fn() }));
jest.mock("../../services/pronunciationCoachService", () => ({
    submitSpeakingPronunciationAttempt: jest.fn(), submitAlphabetPronunciationAttempt: jest.fn(), submitSpeakingRecheck: jest.fn()
}));
jest.mock("../../utils/audioWav", () => ({ convertAudioBlobToWav: jest.fn() }));
jest.mock("../../utils/speakingFeedbackSound", () => ({ playSpeakingFeedbackSound: jest.fn(), prepareSpeakingFeedbackSound: jest.fn() }));

describe("SpeakingPronunciationRecorder microphone edge cases", () => {
    const originalMediaRecorder = window.MediaRecorder;
    const originalMediaDevices = navigator.mediaDevices;
    const originalCreateUrl = URL.createObjectURL;
    const originalRevokeUrl = URL.revokeObjectURL;
    let recorders;
    let tracks;
    let streamRequests;

    const newStream = () => {
        const track = { stop: jest.fn() };
        tracks.push(track);
        return { getTracks: () => [track] };
    };

    beforeEach(() => {
        jest.clearAllMocks();
        recorders = [];
        tracks = [];
        streamRequests = [];
        retainLocalSpeakingRecognizer.mockImplementation(() => ({ recognizer: { ready: true, mode: "相容加速模式", prepare: jest.fn().mockResolvedValue(), transcribe: jest.fn().mockResolvedValue({ recognizedText: "My name is Amy.", audioSeconds: 2 }) }, release: jest.fn() }));
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: jest.fn(() => Promise.resolve(newStream())) } });
        window.MediaRecorder = class {
            static isTypeSupported = () => true;
            constructor() { this.mimeType = "audio/webm;codecs=opus"; this.state = "inactive"; recorders.push(this); }
            start() { this.state = "recording"; }
            stop() {
                this.state = "inactive";
                this.ondataavailable?.({ data: new Blob([new Uint8Array(1500)], { type: this.mimeType }) });
                this.onstop?.();
            }
        };
        URL.createObjectURL = jest.fn(() => "blob:recording");
        URL.revokeObjectURL = jest.fn();
        convertAudioBlobToWav.mockResolvedValue(new Blob([new Uint8Array(1600)], { type: "audio/wav" }));
        submitSpeakingPronunciationAttempt.mockResolvedValue({ assessment_kind: "local_completeness_v1", answer_match: true, scores: { completeness: 90 } });
    });

    afterEach(() => {
        cleanup();
        jest.useRealTimers();
        window.MediaRecorder = originalMediaRecorder;
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: originalMediaDevices });
        URL.createObjectURL = originalCreateUrl;
        URL.revokeObjectURL = originalRevokeUrl;
    });

    const deferGetUserMedia = () => {
        navigator.mediaDevices.getUserMedia.mockImplementation(() => new Promise((resolve, reject) => streamRequests.push({ resolve, reject })));
    };

    it("rapid triple tap on 開始錄音 creates only one recording", async () => {
        render(<SpeakingPronunciationRecorder question={{ id: 9 }} practiceOnly />);
        const mic = screen.getByRole("button", { name: "開始錄音" });
        await act(async () => { fireEvent.click(mic); fireEvent.click(mic); fireEvent.click(mic); });
        expect(recorders).toHaveLength(1);
        const live = tracks.filter(track => track.stop.mock.calls.length === 0);
        expect(live).toHaveLength(1);
    });

    it("leaving the page while recording stops the recorder, the microphone and the timers", async () => {
        jest.useFakeTimers();
        const setBusy = jest.fn();
        const { unmount } = render(<SpeakingActivityContext.Provider value={setBusy}><SpeakingPronunciationRecorder question={{ id: 9 }} onScored={jest.fn()} /></SpeakingActivityContext.Provider>);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始錄音" })); });
        expect(recorders[0].state).toBe("recording");
        unmount();
        expect(recorders[0].state).toBe("inactive");
        expect(tracks[0].stop).toHaveBeenCalled();
        expect(jest.getTimerCount()).toBe(0);
        expect(setBusy).toHaveBeenLastCalledWith(false);
        expect(convertAudioBlobToWav).not.toHaveBeenCalled();
        expect(submitSpeakingPronunciationAttempt).not.toHaveBeenCalled();
    });

    it("leaving the page while the permission prompt is open turns the late microphone off", async () => {
        deferGetUserMedia();
        const { unmount } = render(<SpeakingPronunciationRecorder question={{ id: 9 }} practiceOnly />);
        fireEvent.click(screen.getByRole("button", { name: "開始錄音" }));
        unmount();
        await act(async () => { streamRequests[0].resolve(newStream()); });
        expect(tracks[0].stop).toHaveBeenCalledTimes(1);
        expect(recorders).toHaveLength(0);
    });

    it("switching question while recording discards the half recording without submitting", async () => {
        const { rerender } = render(<SpeakingPronunciationRecorder question={{ id: 9 }} onScored={jest.fn()} />);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始錄音" })); });
        rerender(<SpeakingPronunciationRecorder question={{ id: 10 }} onScored={jest.fn()} />);
        expect(recorders[0].state).toBe("inactive");
        expect(tracks[0].stop).toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "開始錄音" })).toBeEnabled();
        expect(convertAudioBlobToWav).not.toHaveBeenCalled();
        expect(submitSpeakingPronunciationAttempt).not.toHaveBeenCalled();
    });

    it("microphone permission denied shows help and the mic button can be pressed again", async () => {
        navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(Object.assign(new Error("denied"), { name: "NotAllowedError" }));
        render(<SpeakingPronunciationRecorder question={{ id: 9 }} practiceOnly />);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始錄音" })); });
        expect(screen.getByRole("alert")).toBeInTheDocument();
        const retry = screen.getByRole("button", { name: "重新檢查" });
        expect(retry).toBeEnabled();
        await act(async () => { fireEvent.click(retry); });
        expect(recorders).toHaveLength(1);
    });

    it("unsupported browser (no MediaRecorder) shows a microphone problem instead of hanging", async () => {
        window.MediaRecorder = undefined;
        render(<SpeakingPronunciationRecorder question={{ id: 9 }} practiceOnly />);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始錄音" })); });
        expect(screen.getByRole("alert")).toBeInTheDocument();
        expect(navigator.mediaDevices.getUserMedia).not.toHaveBeenCalled();
    });

    it("scoring service failure keeps the recording, shows an error and re-enables 重試評分; double tap submits once", async () => {
        let rejectSubmit;
        submitSpeakingPronunciationAttempt.mockImplementationOnce(() => new Promise((_, reject) => { rejectSubmit = reject; }));
        render(<SpeakingPronunciationRecorder question={{ id: 9 }} onScored={jest.fn()} />);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始錄音" })); });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "先停止並回聽" })); });
        const send = await screen.findByRole("button", { name: "送出評分" });
        await act(async () => { fireEvent.click(send); fireEvent.click(send); });
        await waitFor(() => expect(submitSpeakingPronunciationAttempt).toHaveBeenCalledTimes(1));
        await act(async () => { rejectSubmit(new TypeError("Failed to fetch")); });
        expect(screen.getByRole("alert")).toHaveTextContent("錄音仍保留");
        expect(screen.getByRole("button", { name: "重試評分" })).toBeEnabled();
        expect(screen.getByRole("button", { name: "重新錄音" })).toBeEnabled();
        expect(submitSpeakingPronunciationAttempt).toHaveBeenCalledTimes(1);
    });

    it("leaving the page while scoring ignores the late answer (no saving, no sound)", async () => {
        let resolveSubmit;
        submitSpeakingPronunciationAttempt.mockImplementationOnce(() => new Promise(resolve => { resolveSubmit = resolve; }));
        const onScored = jest.fn();
        const { unmount } = render(<SpeakingPronunciationRecorder question={{ id: 9 }} onScored={onScored} />);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始錄音" })); });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "說完了，送出評分" })); });
        await waitFor(() => expect(submitSpeakingPronunciationAttempt).toHaveBeenCalledTimes(1));
        unmount();
        await act(async () => { resolveSubmit({ assessment_kind: "local_completeness_v1", answer_match: true, scores: { completeness: 90 } }); });
        expect(onScored).not.toHaveBeenCalled();
    });
});
