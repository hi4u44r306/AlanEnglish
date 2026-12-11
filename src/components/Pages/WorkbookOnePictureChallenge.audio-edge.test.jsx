import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import WorkbookOnePictureChallenge from "./WorkbookOnePictureChallenge";

// 只測「聽整句」音檔與答對後換題計時器的邊界。
jest.mock("./SpeakingPracticeSteps", () => function Practice({ question, onCompleted }) {
    return <div>
        <span data-testid="practice-question">{question.id}</span>
        <button type="button" onClick={() => onCompleted({ answer_match: true })}>模擬答對</button>
    </div>;
});

const gapQuestions = [1, 2].map(id => ({
    id,
    sort_order: id,
    model_answer: `It is a cat ${id}.`,
    visual_aid: { kind: "private-image", image_url: `https://r2.example/p${id}.webp`, alt_zh: `圖 ${id}` },
    picture_interaction: { type: "picture_gap_sentence", sentence_pattern: "It is a ____.", sentence_audio_url: `https://r2.example/sentence-${id}.wav` }
}));
const gapChallenge = { id: 30, title: "P30", generation_metadata: { interaction_type: "picture_gap_sentence" }, speaking_questions: gapQuestions };

let audios;
let playImpl;
const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const renderPreview = props => render(<WorkbookOnePictureChallenge correctPauseMs={0} challenge={gapChallenge} firebaseUser={{ uid: "teacher" }}
    staffPreview staffAudioPreview onExit={jest.fn()} {...props} />);
const sentenceButton = () => screen.getByRole("button", { name: "播放整句發音；每個挖空處停留 2 秒" });

describe("WorkbookOnePictureChallenge audio edges", () => {
    const originalAudio = global.Audio;
    beforeEach(() => {
        audios = [];
        playImpl = () => Promise.resolve();
        global.Audio = jest.fn().mockImplementation(url => {
            const audio = { url, onended: null, onerror: null, pause: jest.fn(), play: jest.fn(() => playImpl(audio)) };
            audios.push(audio);
            return audio;
        });
    });
    afterEach(() => {
        global.Audio = originalAudio;
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it("播放中按鈕鎖住，連點不會疊出第二個聲音", async () => {
        renderPreview();
        fireEvent.click(screen.getByRole("button", { name: "預覽題目" }));
        await act(async () => fireEvent.click(sentenceButton()));
        fireEvent.click(sentenceButton());
        fireEvent.click(sentenceButton());
        expect(global.Audio).toHaveBeenCalledTimes(1);
        expect(sentenceButton()).toBeDisabled();
        expect(sentenceButton()).toHaveTextContent("整句播放中…");
        act(() => audios[0].onended());
        expect(sentenceButton()).toBeEnabled();
    });

    it("播放中切到下一題會停止上一題的整句音檔", async () => {
        renderPreview();
        fireEvent.click(screen.getByRole("button", { name: "預覽題目" }));
        await act(async () => fireEvent.click(sentenceButton()));
        fireEvent.click(screen.getByRole("button", { name: "下一題" }));
        expect(audios[0].pause).toHaveBeenCalled();
        expect(sentenceButton()).toBeEnabled();
    });

    it("regression: 換題後上一題被中斷的 play() 不會在新題目顯示「瀏覽器阻擋」", async () => {
        const first = deferred();
        playImpl = () => first.promise;
        renderPreview();
        fireEvent.click(screen.getByRole("button", { name: "預覽題目" }));
        fireEvent.click(sentenceButton());
        fireEvent.click(screen.getByRole("button", { name: "下一題" }));
        playImpl = () => new Promise(() => { });
        fireEvent.click(sentenceButton());
        expect(global.Audio).toHaveBeenLastCalledWith("https://r2.example/sentence-2.wav");
        // 真實瀏覽器：pause() 打斷尚未開始的 play() 會 reject AbortError。
        await act(async () => first.reject(Object.assign(new Error("interrupted"), { name: "AbortError" })));
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        expect(sentenceButton()).toHaveTextContent("整句播放中…");
        // 上一個音檔晚到的 ended 也不能清掉新音檔的狀態
        act(() => audios[0].onended?.());
        expect(sentenceButton()).toHaveTextContent("整句播放中…");
    });

    it("iPhone 拒絕播放時顯示提示且按鈕可再按", async () => {
        playImpl = () => Promise.reject(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));
        renderPreview();
        fireEvent.click(screen.getByRole("button", { name: "預覽題目" }));
        await act(async () => fireEvent.click(sentenceButton()));
        expect(screen.getByRole("alert")).toHaveTextContent("瀏覽器阻擋了播放，請再按一次聽整句。");
        expect(sentenceButton()).toBeEnabled();
    });

    it("播放中離開頁面會暫停音檔", async () => {
        const view = renderPreview();
        fireEvent.click(screen.getByRole("button", { name: "預覽題目" }));
        await act(async () => fireEvent.click(sentenceButton()));
        view.unmount();
        expect(audios[0].pause).toHaveBeenCalled();
    });

    it("答對後等待換題時離開頁面，計時器被清掉、不會結算", async () => {
        jest.useFakeTimers();
        const onFinished = jest.fn();
        const view = render(<WorkbookOnePictureChallenge correctPauseMs={500} challenge={{ ...gapChallenge, speaking_questions: [gapQuestions[0]] }}
            firebaseUser={{ uid: "student" }} onComplete={jest.fn().mockResolvedValue(true)} onFinished={onFinished} onExit={jest.fn()} />);
        fireEvent.click(screen.getByRole("button", { name: "開始挑戰" }));
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "模擬答對" })));
        view.unmount();
        await act(async () => { jest.advanceTimersByTime(1000); });
        expect(onFinished).not.toHaveBeenCalled();
    });

    it("答對後等待換題時確認離開，計時器被清掉", async () => {
        jest.useFakeTimers();
        const onFinished = jest.fn();
        const onExit = jest.fn();
        render(<WorkbookOnePictureChallenge correctPauseMs={500} challenge={{ ...gapChallenge, speaking_questions: [gapQuestions[0]] }}
            firebaseUser={{ uid: "student" }} onComplete={jest.fn().mockResolvedValue(true)} onFinished={onFinished} onExit={onExit} />);
        fireEvent.click(screen.getByRole("button", { name: "開始挑戰" }));
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "模擬答對" })));
        fireEvent.click(screen.getByRole("button", { name: "離開這關" }));
        fireEvent.click(screen.getByRole("button", { name: "確定離開" }));
        await act(async () => { jest.advanceTimersByTime(1000); });
        expect(onExit).toHaveBeenCalledTimes(1);
        expect(onFinished).not.toHaveBeenCalled();
    });
});
