import React from "react";
import "@testing-library/jest-dom";
import { act, cleanup, render, screen, waitFor } from "@testing-library/react";
import AlphabetAutomaticRecorder from "./AlphabetAutomaticRecorder";
import { convertAudioBlobToWav } from "../../utils/audioWav";
import { submitAlphabetPronunciationAttempt } from "../../services/pronunciationCoachService";

jest.mock("../../utils/audioWav", () => ({ convertAudioBlobToWav: jest.fn() }));
jest.mock("../../services/pronunciationCoachService", () => ({ submitAlphabetPronunciationAttempt: jest.fn() }));

describe("AlphabetAutomaticRecorder audio edge cases", () => {
    const originalTimeout = global.setTimeout;
    const originalMediaDevices = navigator.mediaDevices;
    const originalVisibility = Object.getOwnPropertyDescriptor(document, "visibilityState");
    const originalMediaRecorder = window.MediaRecorder;
    const originalAudioContext = window.AudioContext;
    const originalRequestFrame = window.requestAnimationFrame;
    const originalCancelFrame = window.cancelAnimationFrame;
    const originalCreateUrl = URL.createObjectURL;
    const originalRevokeUrl = URL.revokeObjectURL;
    let now;
    let level;
    let frames;
    let recorders;
    let contexts;
    let stopTrack;
    let resumeImpl;
    const onScored = jest.fn();
    const props = {
        firebaseUser: { uid: "student" }, question: { id: 1 },
        foundationRoundId: "11111111-1111-4111-8111-111111111111",
        onScored
    };

    beforeEach(() => {
        jest.clearAllMocks();
        Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
        const nativeTimeout = global.setTimeout;
        global.setTimeout = (fn, ms, ...args) => nativeTimeout(fn, ms === 900 ? 0 : ms, ...args);
        now = 0;
        level = 0;
        frames = new Map();
        recorders = [];
        contexts = [];
        stopTrack = jest.fn();
        resumeImpl = () => Promise.resolve();
        jest.spyOn(performance, "now").mockImplementation(() => now);
        let frameId = 0;
        window.requestAnimationFrame = jest.fn(callback => { frames.set(++frameId, callback); return frameId; });
        window.cancelAnimationFrame = jest.fn(id => frames.delete(id));
        URL.createObjectURL = jest.fn(() => "blob:alphabet-preview");
        URL.revokeObjectURL = jest.fn();
        const audioTrack = { stop: stopTrack };
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: {
            getUserMedia: jest.fn().mockResolvedValue({ getTracks: () => [audioTrack] })
        } });
        window.AudioContext = class {
            constructor() { contexts.push(this); }
            resume = jest.fn(() => resumeImpl());
            close = jest.fn().mockResolvedValue();
            createAnalyser = () => ({ fftSize: 1024, getFloatTimeDomainData: samples => samples.fill(level) });
            createMediaStreamSource = () => ({ connect: jest.fn() });
        };
        window.MediaRecorder = class {
            static isTypeSupported = () => true;
            constructor() { this.state = "inactive"; this.mimeType = "audio/webm"; recorders.push(this); }
            start() { this.state = "recording"; }
            stop() {
                this.state = "inactive";
                this.ondataavailable?.({ data: new Blob([new Uint8Array(1000)], { type: this.mimeType }) });
                this.onstop?.();
            }
        };
        convertAudioBlobToWav.mockResolvedValue(new Blob([new Uint8Array(16000)], { type: "audio/wav" }));
        submitAlphabetPronunciationAttempt.mockResolvedValue({ assessment_kind: "azure_pronunciation", answer_match: true, scores: { pronunciation: 100 }, foundation_round: { status: "open" } });
    });

    afterEach(() => {
        cleanup();
        if (originalVisibility) Object.defineProperty(document, "visibilityState", originalVisibility);
        else delete document.visibilityState;
        global.setTimeout = originalTimeout;
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: originalMediaDevices });
        window.MediaRecorder = originalMediaRecorder;
        window.AudioContext = originalAudioContext;
        window.requestAnimationFrame = originalRequestFrame;
        window.cancelAnimationFrame = originalCancelFrame;
        URL.createObjectURL = originalCreateUrl;
        URL.revokeObjectURL = originalRevokeUrl;
        jest.restoreAllMocks();
    });

    const frame = async (time, volume = 0) => {
        now = time;
        level = volume;
        await act(async () => {
            const pending = [...frames.values()];
            frames.clear();
            pending.forEach(callback => callback(now));
        });
    };
    const startSpeaking = async () => {
        await frame(100);
        await frame(1000, 0.2);
        await frame(1016, 0.2);
        await frame(1032, 0.2);
    };
    const mount = async (extra = {}) => {
        const view = render(<AlphabetAutomaticRecorder {...props} {...extra} />);
        await waitFor(() => expect(recorders.length).toBe(1));
        return view;
    };

    it("leaving the page in the middle of a letter stops the recorder, microphone and detection loop without submitting", async () => {
        const view = await mount();
        await startSpeaking();
        expect(screen.getByText("正在聽你說")).toBeInTheDocument();
        view.unmount();
        expect(recorders[0].state).toBe("inactive");
        expect(stopTrack).toHaveBeenCalledTimes(1);
        expect(contexts[0].close).toHaveBeenCalled();
        expect(frames.size).toBe(0);
        expect(convertAudioBlobToWav).not.toHaveBeenCalled();
        expect(submitAlphabetPronunciationAttempt).not.toHaveBeenCalled();
    });

    it("leaving the page while the permission prompt is open closes the late microphone", async () => {
        let finishPermission;
        const stopLateTrack = jest.fn();
        navigator.mediaDevices.getUserMedia.mockImplementationOnce(() => new Promise(resolve => { finishPermission = resolve; }));
        const view = render(<AlphabetAutomaticRecorder {...props} />);
        view.unmount();
        await act(async () => finishPermission({ getTracks: () => [{ stop: stopLateTrack }] }));
        expect(stopLateTrack).toHaveBeenCalledTimes(1);
        expect(contexts).toHaveLength(0);
        expect(recorders).toHaveLength(0);
    });

    it("leaving the page while the letter is being scored ignores the late score", async () => {
        let finish;
        submitAlphabetPronunciationAttempt.mockImplementationOnce(() => new Promise(resolve => { finish = resolve; }));
        const view = await mount();
        await startSpeaking();
        await frame(1950);
        await waitFor(() => expect(submitAlphabetPronunciationAttempt).toHaveBeenCalledTimes(1));
        view.unmount();
        await act(async () => finish({ assessment_kind: "azure_pronunciation", answer_match: true, scores: { pronunciation: 100 }, foundation_round: { status: "open" } }));
        expect(onScored).not.toHaveBeenCalled();
    });

    it("pausing the round mid-letter drops the half recording and never submits it", async () => {
        const view = await mount();
        await startSpeaking();
        view.rerender(<AlphabetAutomaticRecorder {...props} paused />);
        expect(recorders[0].state).toBe("inactive");
        await frame(2000);
        expect(submitAlphabetPronunciationAttempt).not.toHaveBeenCalled();
        expect(convertAudioBlobToWav).not.toHaveBeenCalled();
    });

    it("tab hidden while waiting releases the microphone and the detection loop", async () => {
        await mount();
        await frame(100);
        await act(async () => {
            Object.defineProperty(document, "visibilityState", { configurable: true, value: "hidden" });
            document.dispatchEvent(new Event("visibilitychange"));
        });
        expect(stopTrack).toHaveBeenCalledTimes(1);
        expect(recorders[0].state).toBe("inactive");
        expect(frames.size).toBe(0);
        expect(screen.getByRole("alert")).toHaveTextContent("麥克風已暫停");
    });

    it("iPhone refusing to resume the audio engine closes the microphone and offers a retry", async () => {
        resumeImpl = () => Promise.reject(Object.assign(new Error("resume blocked"), { name: "NotAllowedError" }));
        render(<AlphabetAutomaticRecorder {...props} />);
        expect(await screen.findByRole("alert")).toBeInTheDocument();
        expect(stopTrack).toHaveBeenCalledTimes(1);
        expect(contexts[0].close).toHaveBeenCalled();
        expect(recorders).toHaveLength(0);
        expect(screen.getByRole("button", { name: "重新檢查" })).toBeEnabled();
    });

    it("microphone hardware missing shows the not-found help instead of a stuck spinner", async () => {
        navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(Object.assign(new Error("none"), { name: "NotFoundError" }));
        render(<AlphabetAutomaticRecorder {...props} />);
        expect(await screen.findByRole("alert")).toHaveTextContent("找不到麥克風");
        expect(screen.queryByText("正在開啟麥克風…")).not.toBeInTheDocument();
    });

    it("budget exhausted on scoring disables retry buttons so the child cannot spam submissions", async () => {
        submitAlphabetPronunciationAttempt.mockRejectedValueOnce(Object.assign(new Error("本月額度已用完"), { code: "letter_monthly_budget_exhausted" }));
        await mount();
        await startSpeaking();
        await frame(1950);
        expect(await screen.findByText("本月額度已用完")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "重試評分" })).toBeDisabled();
        expect(screen.getByRole("button", { name: "重新錄音" })).toBeDisabled();
        expect(submitAlphabetPronunciationAttempt).toHaveBeenCalledTimes(1);
    });
});
