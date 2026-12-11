import React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import SpeakingQuestionClip from "./SpeakingQuestionClip";
import { SpeakingActivityContext } from "./SpeakingActivityContext";

const clip = { type: "audio", url: "https://r2.example/wb3-p4.mp3?sig=1", start_ms: 6280, end_ms: 11580 };
const otherClip = { type: "audio", url: "https://r2.example/wb3-p5.mp3?sig=2", start_ms: 1000, end_ms: 3000 };

describe("SpeakingQuestionClip audio edge cases", () => {
    let playSpy;
    let pauseSpy;
    let loadSpy;
    let frames;

    beforeEach(() => {
        frames = [];
        playSpy = jest.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
        pauseSpy = jest.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(function pause() {});
        // 預設：音檔資訊不會自己載入完成，由測試決定何時觸發 loadedmetadata。
        loadSpy = jest.spyOn(window.HTMLMediaElement.prototype, "load").mockImplementation(function load() {});
        let id = 0;
        jest.spyOn(window, "requestAnimationFrame").mockImplementation(callback => { frames.push(callback); return ++id; });
        jest.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    });

    afterEach(() => { cleanup(); jest.restoreAllMocks(); });

    const markPlaying = audio => Object.defineProperty(audio, "paused", { configurable: true, get: () => false });

    it("pressing 停止 while playing really pauses and frees the microphone", async () => {
        loadSpy.mockImplementation(function load() { this.dispatchEvent(new Event("loadedmetadata")); });
        const setBusy = jest.fn();
        render(<SpeakingActivityContext.Provider value={setBusy}><SpeakingQuestionClip clip={clip} /></SpeakingActivityContext.Provider>);
        const audio = document.querySelector("audio");
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "聽這題" })); });
        markPlaying(audio);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "停止" })); });
        expect(pauseSpy).toHaveBeenCalled();
        expect(setBusy).toHaveBeenLastCalledWith(false);
        expect(screen.getByRole("button", { name: "聽這題" })).toHaveAttribute("aria-pressed", "false");
    });

    it("regression: double tap while the clip is still loading starts only one playback and reports 'played' once", async () => {
        const onPlayed = jest.fn();
        render(<SpeakingQuestionClip clip={clip} onPlayed={onPlayed} />);
        const audio = document.querySelector("audio");
        const button = screen.getByRole("button", { name: "聽這題" });
        await act(async () => { fireEvent.click(button); fireEvent.click(button); fireEvent.click(button); });
        expect(loadSpy).toHaveBeenCalledTimes(1);
        await act(async () => { audio.dispatchEvent(new Event("loadedmetadata")); });
        expect(playSpy).toHaveBeenCalledTimes(1);
        expect(frames).toHaveLength(1);
        markPlaying(audio);
        audio.currentTime = 11.6;
        act(() => { frames.splice(0).forEach(callback => callback()); });
        expect(onPlayed).toHaveBeenCalledTimes(1);
    });

    it("regression: switching question while the clip is loading does not play the old part or leave the microphone locked", async () => {
        const setBusy = jest.fn();
        const { rerender } = render(<SpeakingActivityContext.Provider value={setBusy}><SpeakingQuestionClip clip={clip} /></SpeakingActivityContext.Provider>);
        const audio = document.querySelector("audio");
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "聽這題" })); });
        rerender(<SpeakingActivityContext.Provider value={setBusy}><SpeakingQuestionClip clip={otherClip} /></SpeakingActivityContext.Provider>);
        await act(async () => { audio.dispatchEvent(new Event("loadedmetadata")); });
        expect(playSpy).not.toHaveBeenCalled();
        expect(setBusy).not.toHaveBeenCalledWith(true);
        expect(screen.getByRole("button", { name: "聽這題" })).toBeEnabled();
        // 新題目可以正常播放自己的片段。
        loadSpy.mockImplementation(function load() { this.dispatchEvent(new Event("loadedmetadata")); });
        Object.defineProperty(audio, "readyState", { configurable: true, get: () => 0 });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "聽這題" })); });
        expect(audio.currentTime).toBeCloseTo(1);
        expect(playSpy).toHaveBeenCalledTimes(1);
    });

    it("regression: leaving the page while the clip is loading never starts sound in the background", async () => {
        const setBusy = jest.fn();
        const { unmount } = render(<SpeakingActivityContext.Provider value={setBusy}><SpeakingQuestionClip clip={clip} /></SpeakingActivityContext.Provider>);
        const audio = document.querySelector("audio");
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "聽這題" })); });
        unmount();
        await act(async () => { audio.dispatchEvent(new Event("loadedmetadata")); });
        expect(playSpy).not.toHaveBeenCalled();
        expect(setBusy).toHaveBeenLastCalledWith(false);
        expect(setBusy).not.toHaveBeenCalledWith(true);
    });

    it("unmount while playing pauses the audio, stops the progress loop and releases busy", async () => {
        loadSpy.mockImplementation(function load() { this.dispatchEvent(new Event("loadedmetadata")); });
        const setBusy = jest.fn();
        const { unmount } = render(<SpeakingActivityContext.Provider value={setBusy}><SpeakingQuestionClip clip={clip} /></SpeakingActivityContext.Provider>);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "聽這題" })); });
        expect(setBusy).toHaveBeenLastCalledWith(true);
        markPlaying(document.querySelector("audio"));
        pauseSpy.mockClear();
        unmount();
        expect(pauseSpy).toHaveBeenCalledTimes(1);
        expect(window.cancelAnimationFrame).toHaveBeenCalled();
        expect(setBusy).toHaveBeenLastCalledWith(false);
    });

    it("iPhone autoplay block (NotAllowedError) returns to a usable button with a retry message", async () => {
        loadSpy.mockImplementation(function load() { this.dispatchEvent(new Event("loadedmetadata")); });
        playSpy.mockImplementationOnce(() => Promise.reject(Object.assign(new Error("not allowed"), { name: "NotAllowedError" })));
        const setBusy = jest.fn();
        render(<SpeakingActivityContext.Provider value={setBusy}><SpeakingQuestionClip clip={clip} /></SpeakingActivityContext.Provider>);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "聽這題" })); });
        expect(screen.getByRole("alert")).toHaveTextContent("請再按一次");
        expect(setBusy).toHaveBeenLastCalledWith(false);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "聽這題" })); });
        expect(playSpy).toHaveBeenCalledTimes(2);
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "停止" })).toBeInTheDocument();
    });

    it("a network error while loading the clip shows the retry message and does not lock the button", async () => {
        loadSpy.mockImplementation(function load() { this.dispatchEvent(new Event("error")); });
        render(<SpeakingQuestionClip clip={clip} />);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "聽這題" })); });
        expect(playSpy).not.toHaveBeenCalled();
        expect(screen.getByRole("alert")).toHaveTextContent("請再按一次");
        expect(screen.getByRole("button", { name: "聽這題" })).toBeEnabled();
    });
});
