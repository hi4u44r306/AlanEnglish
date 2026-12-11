import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import PronunciationCoach from "./PronunciationCoach";
import { submitPronunciationAttempt } from "../../services/pronunciationCoachService";
import { convertAudioBlobToWav } from "../../utils/audioWav";

jest.mock("../../auth/AuthContext", () => ({
    useAuth: () => ({
        firebaseUser: { getIdToken: jest.fn() },
        role: "student",
        studentProfile: { membership: { effective_access: { features: { pronunciation: true } } } }
    })
}));
jest.mock("../../services/pronunciationCoachService", () => ({ submitPronunciationAttempt: jest.fn() }));
jest.mock("../../utils/audioWav", () => ({ convertAudioBlobToWav: jest.fn() }));

describe("PronunciationCoach recording and speech edge cases", () => {
    const originalMediaDevices = navigator.mediaDevices;
    const originalMediaRecorder = window.MediaRecorder;
    const originalSpeech = window.speechSynthesis;
    const originalUtterance = window.SpeechSynthesisUtterance;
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
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: {
            getUserMedia: jest.fn(() => Promise.resolve(newStream()))
        } });
        window.MediaRecorder = class {
            static isTypeSupported = () => true;
            constructor() { this.state = "inactive"; this.mimeType = "audio/webm"; recorders.push(this); }
            start() { this.state = "recording"; }
            stop() {
                this.state = "inactive";
                this.ondataavailable?.({ data: new Blob([new Uint8Array(2000)], { type: this.mimeType }) });
                this.onstop?.();
            }
        };
        window.speechSynthesis = { cancel: jest.fn(), speak: jest.fn() };
        window.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
        URL.createObjectURL = jest.fn(() => "blob:coach-preview");
        URL.revokeObjectURL = jest.fn();
        convertAudioBlobToWav.mockResolvedValue(new Blob([new Uint8Array(3000)], { type: "audio/wav" }));
    });

    afterEach(() => {
        cleanup();
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: originalMediaDevices });
        window.MediaRecorder = originalMediaRecorder;
        window.speechSynthesis = originalSpeech;
        window.SpeechSynthesisUtterance = originalUtterance;
        URL.createObjectURL = originalCreateUrl;
        URL.revokeObjectURL = originalRevokeUrl;
        jest.useRealTimers();
    });

    const deferGetUserMedia = () => {
        navigator.mediaDevices.getUserMedia.mockImplementation(() => new Promise((resolve, reject) => streamRequests.push({ resolve, reject })));
    };
    const startButton = () => screen.getByRole("button", { name: /開始錄音/ });
    const record = async () => {
        await act(async () => { fireEvent.click(startButton()); });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "完成錄音" })); });
    };

    it("完成錄音 really stops the recorder and turns the microphone off", async () => {
        render(<PronunciationCoach />);
        await record();
        expect(recorders[0].state).toBe("inactive");
        expect(tracks[0].stop).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("button", { name: /送出評分/ })).toBeEnabled();
    });

    it("regression: double tap on 開始錄音 while the permission prompt is open opens only one microphone", async () => {
        deferGetUserMedia();
        render(<PronunciationCoach />);
        fireEvent.click(startButton());
        fireEvent.click(startButton());
        fireEvent.click(startButton());
        expect(navigator.mediaDevices.getUserMedia).toHaveBeenCalledTimes(1);
        await act(async () => { streamRequests[0].resolve(newStream()); });
        expect(recorders).toHaveLength(1);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "完成錄音" })); });
        expect(tracks.every(track => track.stop.mock.calls.length === 1)).toBe(true);
    });

    it("regression: leaving the page while the permission prompt is open turns the late microphone off", async () => {
        deferGetUserMedia();
        const { unmount } = render(<PronunciationCoach />);
        fireEvent.click(startButton());
        unmount();
        await act(async () => { streamRequests[0].resolve(newStream()); });
        expect(tracks[0].stop).toHaveBeenCalledTimes(1);
        expect(recorders).toHaveLength(0);
    });

    it("leaving the page while recording stops the recorder, the microphone and the timers", async () => {
        jest.useFakeTimers();
        const { unmount } = render(<PronunciationCoach />);
        await act(async () => { fireEvent.click(startButton()); });
        expect(recorders[0].state).toBe("recording");
        const onstop = jest.spyOn(recorders[0], "stop");
        unmount();
        expect(onstop).toHaveBeenCalledTimes(1);
        expect(tracks[0].stop).toHaveBeenCalled();
        expect(URL.createObjectURL).not.toHaveBeenCalled();
        expect(jest.getTimerCount()).toBe(0);
    });

    it("microphone permission denied shows a clear message and lets the child try again", async () => {
        navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(Object.assign(new Error("denied"), { name: "NotAllowedError" }));
        render(<PronunciationCoach />);
        await act(async () => { fireEvent.click(startButton()); });
        expect(screen.getByRole("alert")).toHaveTextContent("請允許麥克風權限");
        expect(startButton()).toBeEnabled();
        await act(async () => { fireEvent.click(startButton()); });
        expect(screen.getByRole("button", { name: "完成錄音" })).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("any other microphone failure shows the generic message", async () => {
        navigator.mediaDevices.getUserMedia.mockRejectedValueOnce(Object.assign(new Error("busy"), { name: "NotReadableError" }));
        render(<PronunciationCoach />);
        await act(async () => { fireEvent.click(startButton()); });
        expect(screen.getByRole("alert")).toHaveTextContent("目前無法啟動麥克風");
    });

    it("scoring service failure shows an error and re-enables 送出評分; double tap submits once", async () => {
        let rejectSubmit;
        submitPronunciationAttempt.mockImplementationOnce(() => new Promise((_, reject) => { rejectSubmit = reject; }));
        render(<PronunciationCoach />);
        await record();
        const submit = screen.getByRole("button", { name: /送出評分/ });
        await act(async () => { fireEvent.click(submit); });
        fireEvent.click(screen.getByRole("button", { name: /AI 評分中/ }));
        await waitFor(() => expect(submitPronunciationAttempt).toHaveBeenCalledTimes(1));
        await act(async () => { rejectSubmit(new Error("網路中斷")); });
        expect(screen.getByRole("alert")).toHaveTextContent("網路中斷");
        expect(screen.getByRole("button", { name: /送出評分/ })).toBeEnabled();
        expect(submitPronunciationAttempt).toHaveBeenCalledTimes(1);
    });

    it("slow demo voice: tapping again restarts instead of overlapping, and leaving or switching lesson stops it", () => {
        const { unmount } = render(<PronunciationCoach />);
        fireEvent.click(screen.getByRole("button", { name: /慢速示範/ }));
        fireEvent.click(screen.getByRole("button", { name: /慢速示範/ }));
        expect(window.speechSynthesis.speak).toHaveBeenCalledTimes(2);
        expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(2);
        fireEvent.click(screen.getByRole("button", { name: /第一次見面/ }));
        expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(3);
        unmount();
        expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(4);
    });

    it("regression: starting to record silences the demo voice so it is not recorded", async () => {
        render(<PronunciationCoach />);
        fireEvent.click(screen.getByRole("button", { name: /慢速示範/ }));
        window.speechSynthesis.cancel.mockClear();
        await act(async () => { fireEvent.click(startButton()); });
        expect(window.speechSynthesis.cancel).toHaveBeenCalled();
    });

    it("lesson buttons are locked while recording", async () => {
        render(<PronunciationCoach />);
        await act(async () => { fireEvent.click(startButton()); });
        expect(screen.getByRole("button", { name: /第一次見面/ })).toBeDisabled();
    });
});
