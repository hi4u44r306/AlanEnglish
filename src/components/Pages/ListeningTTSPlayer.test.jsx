import React from "react";
import "@testing-library/jest-dom";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import ListeningTTSPlayer from "./ListeningTTSPlayer";

const SCRIPT = "Tom has a red kite. He flies it in the park.";

describe("ListeningTTSPlayer", () => {
    let synth;
    let spoken;
    let voices;
    let voiceListeners;

    const installSpeech = () => {
        spoken = [];
        voiceListeners = [];
        voices = [
            { name: "Microsoft David", lang: "en-US" },
            { name: "Google US English", lang: "en-US" },
            { name: "Google 國語", lang: "zh-TW" }
        ];
        synth = {
            speak: jest.fn(utterance => { spoken.push(utterance); }),
            cancel: jest.fn(),
            pause: jest.fn(),
            resume: jest.fn(),
            getVoices: jest.fn(() => voices),
            addEventListener: jest.fn((type, listener) => { if (type === "voiceschanged") voiceListeners.push(listener); }),
            removeEventListener: jest.fn((type, listener) => { voiceListeners = voiceListeners.filter(item => item !== listener); })
        };
        Object.defineProperty(window, "speechSynthesis", { configurable: true, writable: true, value: synth });
        window.SpeechSynthesisUtterance = function FakeUtterance(text) { this.text = text; };
    };

    const removeSpeech = () => {
        delete window.speechSynthesis;
        delete window.SpeechSynthesisUtterance;
    };

    const last = () => spoken[spoken.length - 1];
    const fire = (utterance, type) => act(() => { utterance[`on${type}`]?.({ type }); });
    const mainButton = () => screen.getByRole("button", { name: /播放聽力|繼續播放|暫停/ });
    const restartButton = () => screen.getByRole("button", { name: /重播/ });

    beforeEach(() => {
        jest.useFakeTimers();
        installSpeech();
    });

    afterEach(() => {
        cleanup(); // unmount while the fake speech engine still exists
        jest.useRealTimers();
        removeSpeech();
    });

    it("renders nothing for an empty or whitespace-only script", () => {
        const { container, rerender } = render(<ListeningTTSPlayer script="" />);
        expect(container).toBeEmptyDOMElement();
        rerender(<ListeningTTSPlayer script="   " />);
        expect(container).toBeEmptyDOMElement();
        rerender(<ListeningTTSPlayer />);
        expect(container).toBeEmptyDOMElement();
    });

    it("shows a browser warning and no play controls when speech synthesis is unsupported", () => {
        removeSpeech();
        render(<ListeningTTSPlayer script={SCRIPT} />);
        expect(screen.getByText(/不支援內建英文語音播放/)).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /播放聽力/ })).not.toBeInTheDocument();
        // The transcript toggle still works without speech support.
        fireEvent.click(screen.getByRole("button", { name: "顯示聽力原文" }));
        expect(screen.getByText(SCRIPT)).toBeInTheDocument();
    });

    it("plays with an English voice at the default 0.9x rate and counts only real starts", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        expect(screen.getByText("語音：Google US English")).toBeInTheDocument();
        fireEvent.click(mainButton());
        expect(synth.speak).toHaveBeenCalledTimes(1);
        expect(last()).toMatchObject({ text: SCRIPT, rate: 0.9, lang: "en-US", voice: voices[1] });
        // Not counted until the engine actually starts speaking.
        expect(screen.getByText("已播放 0 次")).toBeInTheDocument();
        fire(last(), "start");
        expect(screen.getByText("已播放 1 次")).toBeInTheDocument();
        expect(mainButton()).toHaveTextContent("暫停");
        fire(last(), "end");
        expect(mainButton()).toHaveTextContent("播放聽力");
    });

    it("pauses and resumes the same utterance instead of starting over", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(mainButton());
        fire(last(), "start");
        fireEvent.click(mainButton());
        expect(synth.pause).toHaveBeenCalledTimes(1);
        expect(mainButton()).toHaveTextContent("繼續播放");
        fireEvent.click(mainButton());
        expect(synth.resume).toHaveBeenCalledTimes(1);
        expect(synth.speak).toHaveBeenCalledTimes(1);
        expect(mainButton()).toHaveTextContent("暫停");
    });

    it("falls back to the device voice label when no English voice exists, then picks one when voices load", () => {
        voices = [{ name: "Google 國語", lang: "zh-TW" }];
        render(<ListeningTTSPlayer script={SCRIPT} />);
        expect(screen.getByText("使用裝置英文語音")).toBeInTheDocument();
        voices = [{ name: "Samantha", lang: "en-US" }];
        act(() => { voiceListeners.forEach(listener => listener()); });
        expect(screen.getByText("語音：Samantha")).toBeInTheDocument();
        fireEvent.click(mainButton());
        expect(last()).toMatchObject({ lang: "en-US", voice: voices[0] });
    });

    it("changing speed while speaking stops the old speech and the next play uses the new rate", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(mainButton());
        fire(last(), "start");
        synth.cancel.mockClear();
        fireEvent.click(screen.getByRole("button", { name: "0.75x" }));
        expect(synth.cancel).toHaveBeenCalled();
        expect(mainButton()).toHaveTextContent("播放聽力");
        expect(screen.getByRole("button", { name: "0.75x" })).toHaveClass("active");
        fireEvent.click(mainButton());
        expect(last().rate).toBe(0.75);
    });

    it("a new script cancels speech that belongs to the previous passage", () => {
        const { rerender } = render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(mainButton());
        fire(last(), "start");
        synth.cancel.mockClear();
        rerender(<ListeningTTSPlayer script="A new passage." />);
        expect(synth.cancel).toHaveBeenCalled();
        expect(mainButton()).toHaveTextContent("播放聽力");
        fireEvent.click(mainButton());
        expect(last().text).toBe("A new passage.");
    });

    it("leaving the page while speaking cancels speech and stops listening for voice changes", () => {
        const { unmount } = render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(mainButton());
        fire(last(), "start");
        synth.cancel.mockClear();
        unmount();
        expect(synth.cancel).toHaveBeenCalled();
        expect(voiceListeners).toHaveLength(0);
    });

    it("an engine error resets the button so the student can try again", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(mainButton());
        fire(last(), "start");
        fire(last(), "error");
        expect(mainButton()).toHaveTextContent("播放聽力");
        fireEvent.click(mainButton());
        expect(synth.speak).toHaveBeenCalledTimes(2);
    });

    it("toggles the transcript with the keyboard-accessible button", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        expect(screen.queryByText(SCRIPT)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "顯示聽力原文" }));
        expect(screen.getByText(SCRIPT)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "隱藏聽力原文" }));
        expect(screen.queryByText(SCRIPT)).not.toBeInTheDocument();
    });

    it("restart while speaking starts the passage again from the beginning", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(mainButton());
        fire(last(), "start");
        fireEvent.click(restartButton());
        expect(synth.cancel).toHaveBeenCalled();
        act(() => { jest.advanceTimersByTime(80); });
        expect(synth.speak).toHaveBeenCalledTimes(2);
        fire(last(), "start");
        expect(screen.getByText("已播放 2 次")).toBeInTheDocument();
    });

    it("regression: 重播 after pausing really starts over instead of only resuming the cancelled speech", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(mainButton());
        fire(last(), "start");
        fireEvent.click(mainButton()); // pause
        expect(mainButton()).toHaveTextContent("繼續播放");
        fireEvent.click(restartButton());
        act(() => { jest.advanceTimersByTime(80); });
        expect(synth.speak).toHaveBeenCalledTimes(2);
        expect(synth.resume).not.toHaveBeenCalled();
    });

    it("regression: leaving the page right after 重播 never starts speech on the next page", () => {
        const { unmount } = render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(restartButton());
        unmount();
        act(() => { jest.advanceTimersByTime(500); });
        expect(synth.speak).not.toHaveBeenCalled();
    });

    it("regression: rapid triple-click on 重播 speaks the passage only once", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(restartButton());
        fireEvent.click(restartButton());
        fireEvent.click(restartButton());
        act(() => { jest.advanceTimersByTime(500); });
        expect(synth.speak).toHaveBeenCalledTimes(1);
    });

    it("regression: changing speed right after 重播 does not start the old-speed speech", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(restartButton());
        fireEvent.click(screen.getByRole("button", { name: "1x" }));
        act(() => { jest.advanceTimersByTime(500); });
        expect(synth.speak).not.toHaveBeenCalled();
        expect(mainButton()).toHaveTextContent("播放聽力");
    });

    it("regression: a late end/error from a cancelled utterance does not flip the button while new speech plays", () => {
        render(<ListeningTTSPlayer script={SCRIPT} />);
        fireEvent.click(mainButton()); // utterance 1
        const first = last();
        fireEvent.click(mainButton()); // double click before start -> utterance 2
        const second = last();
        expect(second).not.toBe(first);
        fire(second, "start");
        fire(first, "error"); // "interrupted" from cancel() arrives late
        fire(first, "end");
        expect(mainButton()).toHaveTextContent("暫停");
        fireEvent.click(mainButton());
        expect(synth.pause).toHaveBeenCalledTimes(1);
        // A stale start must not count as an extra play.
        fire(first, "start");
        expect(screen.getByText("已播放 1 次")).toBeInTheDocument();
    });
});
