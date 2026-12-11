import React from "react";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import SpeakingReviewPractice from "./SpeakingReviewPractice";

let recorderProps;
jest.mock("./SpeakingPronunciationRecorder", () => props => { recorderProps = props; return <p>recorder {props.question.id}</p>; });
jest.mock("./SpeakingVisualAid", () => () => null);

const challenge = {
    title: "Unit 1",
    speaking_questions: [
        { id: 1, question_text: "What is your name?", model_audio_url: "/demo-1.mp3" },
        { id: 2, question_text: "How old are you?", model_audio_url: "/demo-2.mp3" }
    ]
};

describe("SpeakingReviewPractice demo audio edge cases", () => {
    const OriginalAudio = window.Audio;
    let audios;
    let playImpl;

    beforeEach(() => {
        audios = [];
        playImpl = () => Promise.resolve();
        window.Audio = jest.fn(function Audio(src) {
            const audio = { src, currentTime: 0, paused: true, play: jest.fn(() => { audio.paused = false; return playImpl(audio); }), pause: jest.fn(() => { audio.paused = true; }) };
            audios.push(audio);
            return audio;
        });
    });

    afterEach(() => {
        cleanup();
        window.Audio = OriginalAudio;
        recorderProps = undefined;
    });

    const listen = () => screen.getByRole("button", { name: "聽示範" });

    it("rapid triple tap keeps only one demo sounding", async () => {
        render(<SpeakingReviewPractice challenge={challenge} onExit={jest.fn()} />);
        await act(async () => { fireEvent.click(listen()); fireEvent.click(listen()); fireEvent.click(listen()); });
        expect(audios).toHaveLength(3);
        expect(audios.filter(audio => !audio.paused)).toHaveLength(1);
        expect(audios[2].paused).toBe(false);
    });

    it("regression: a demo interrupted by the next tap (AbortError) does not show a false error", async () => {
        let rejectFirst;
        playImpl = audio => audio === audios[0] ? new Promise((_, reject) => { rejectFirst = reject; }) : Promise.resolve();
        render(<SpeakingReviewPractice challenge={challenge} onExit={jest.fn()} />);
        fireEvent.click(listen());
        fireEvent.click(listen());
        await act(async () => { rejectFirst(Object.assign(new Error("interrupted by pause"), { name: "AbortError" })); });
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("iPhone autoplay rejection of the current demo shows a retry hint and keeps the button usable", async () => {
        playImpl = () => Promise.reject(Object.assign(new Error("not allowed"), { name: "NotAllowedError" }));
        render(<SpeakingReviewPractice challenge={challenge} onExit={jest.fn()} />);
        await act(async () => { fireEvent.click(listen()); });
        expect(screen.getByRole("alert")).toHaveTextContent("請再按一次播放示範");
        expect(listen()).toBeEnabled();
        playImpl = () => Promise.resolve();
        await act(async () => { fireEvent.click(listen()); });
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("a network error on the demo shows a message", async () => {
        render(<SpeakingReviewPractice challenge={challenge} onExit={jest.fn()} />);
        await act(async () => { fireEvent.click(listen()); });
        act(() => { audios[0].onerror(); });
        expect(screen.getByRole("alert")).toHaveTextContent("示範暫時無法播放");
    });

    it("regression: switching question stops the demo and the old question's error/late rejection does not leak to the new one", async () => {
        let rejectFirst;
        playImpl = () => new Promise((_, reject) => { rejectFirst = reject; });
        render(<SpeakingReviewPractice challenge={challenge} onExit={jest.fn()} />);
        fireEvent.click(listen());
        fireEvent.click(screen.getByRole("button", { name: "下一題" }));
        expect(audios[0].pause).toHaveBeenCalled();
        await act(async () => { rejectFirst(new Error("aborted")); });
        act(() => { audios[0].onerror(); });
        expect(screen.getByText("How old are you?")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("leaving the page while the demo plays pauses it", async () => {
        const { unmount } = render(<SpeakingReviewPractice challenge={challenge} onExit={jest.fn()} />);
        await act(async () => { fireEvent.click(listen()); });
        unmount();
        expect(audios[0].pause).toHaveBeenCalled();
        expect(audios[0].paused).toBe(true);
    });

    it("starting a recording stops the demo, and the listen button is locked while recording", async () => {
        render(<SpeakingReviewPractice challenge={challenge} onExit={jest.fn()} />);
        await act(async () => { fireEvent.click(listen()); });
        act(() => { recorderProps.onRetry(); recorderProps.onPhaseChange("recording"); });
        expect(audios[0].pause).toHaveBeenCalled();
        expect(listen()).toBeDisabled();
        act(() => { recorderProps.onPhaseChange("review"); });
        expect(listen()).toBeEnabled();
    });
});
