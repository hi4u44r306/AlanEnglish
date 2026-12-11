import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import WorkbookOneFoundationChallenge from "./WorkbookOneFoundationChallenge";

// 只測 A–Z 主音檔的播放邊界：暫停、被瀏覽器擋、離開頁面、連點、服務失敗。
jest.mock("./AlphabetAutomaticRecorder", () => function AutomaticRecorder() {
    return <div>麥克風已開啟</div>;
});
jest.mock("./SpeakingPracticeSteps", () => function Practice() {
    return <div>practice</div>;
});

const letters = "ABCDEFGHIJKLMNOPQRSTUVWXYZ".split("");
const questions = letters.map((letter, index) => ({ id: index + 1, sort_order: index, question_text: letter, model_answer: letter }));
const alphabetAudio = {
    audio_url: "https://audio.test/alphabet-master.wav",
    segments: questions.map((question, index) => ({ question_id: question.id, start_ms: index * 2000, end_ms: index * 2000 + 1200 }))
};
const challenge = { id: 1, title: "A–Z", generation_metadata: { interaction_type: "alphabet_round" }, speaking_questions: questions, alphabet_audio: alphabetAudio };

let audios;
let playImpl;
const makeAudio = () => {
    const audio = {
        readyState: 4,
        currentTime: 0,
        onended: null,
        onerror: null,
        ontimeupdate: null,
        onloadedmetadata: null,
        oncanplay: null,
        paused: true,
        pause: jest.fn(function pause() { this.paused = true; }),
        play: jest.fn(function play() { this.paused = false; return playImpl(this); })
    };
    audios.push(audio);
    return audio;
};

const renderIntro = props => render(<WorkbookOneFoundationChallenge challenge={challenge} firebaseUser={{ uid: "student" }}
    onComplete={jest.fn()} onStartRound={jest.fn()} onExit={jest.fn()} {...props} />);

describe("WorkbookOneFoundationChallenge audio edges", () => {
    const originalAudio = global.Audio;
    beforeEach(() => {
        jest.useFakeTimers();
        audios = [];
        playImpl = () => Promise.resolve();
        global.Audio = jest.fn().mockImplementation(makeAudio);
    });
    afterEach(() => {
        global.Audio = originalAudio;
        jest.useRealTimers();
        jest.restoreAllMocks();
    });

    it("暫停按鈕真的暫停音檔，並恢復可再播放", async () => {
        renderIntro();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "開始聽 A–Z" })));
        const audio = audios[0];
        expect(audio.play).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("button", { name: /開始聽 A–Z|繼續聽/ })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "暫停" }));
        expect(audio.pause).toHaveBeenCalled();
        expect(audio.paused).toBe(true);
        expect(audio.onended).toBeNull();
        expect(screen.queryByRole("button", { name: "暫停" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: /開始聽 A–Z|繼續聽/ })).toBeEnabled();
        // 暫停後晚到的 ended 不會把導聽標成完成
        expect(screen.getByRole("button", { name: "開始挑戰" })).toBeDisabled();
    });

    it("iPhone 拒絕播放（NotAllowedError）時顯示提示並可再按一次", async () => {
        playImpl = () => Promise.reject(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));
        renderIntro();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "開始聽 A–Z" })));
        expect(screen.getByRole("alert")).toHaveTextContent("瀏覽器暫時無法播放標準發音，請再按一次");
        expect(screen.getByRole("button", { name: "開始聽 A–Z" })).toBeEnabled();
        expect(screen.queryByRole("button", { name: "暫停" })).not.toBeInTheDocument();
        playImpl = () => Promise.resolve();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "開始聽 A–Z" })));
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        expect(audios[0].play).toHaveBeenCalledTimes(2);
    });

    it("音檔載入錯誤會停止播放並顯示錯誤", async () => {
        renderIntro();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "開始聽 A–Z" })));
        act(() => audios[0].onerror());
        expect(audios[0].pause).toHaveBeenCalled();
        expect(screen.getByRole("alert")).toHaveTextContent("標準發音暫時無法播放");
        expect(screen.getByRole("button", { name: /開始聽 A–Z|繼續聽/ })).toBeEnabled();
    });

    it("播放中離開頁面會暫停音檔、清掉事件，晚到的 ended 不會回呼服務", async () => {
        const onCompleteAlphabetIntro = jest.fn().mockResolvedValue({ completed: true });
        const onStartAlphabetIntro = jest.fn().mockResolvedValue({ listen_session_id: "listen-1" });
        const view = renderIntro({ onStartAlphabetIntro, onCompleteAlphabetIntro });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "開始聽 A–Z" })));
        const audio = audios[0];
        expect(audio.play).toHaveBeenCalled();
        const lateEnded = audio.onended;
        view.unmount();
        expect(audio.pause).toHaveBeenCalled();
        expect(audio.onended).toBeNull();
        expect(audio.ontimeupdate).toBeNull();
        await act(async () => lateEnded?.());
        expect(onCompleteAlphabetIntro).not.toHaveBeenCalled();
        expect(jest.getTimerCount()).toBe(0);
    });

    it("等待建立聆聽紀錄時離開頁面，回來的回應不會再播放音檔", async () => {
        let resolveStart;
        const onStartAlphabetIntro = jest.fn(() => new Promise(resolve => { resolveStart = resolve; }));
        const view = renderIntro({ onStartAlphabetIntro });
        fireEvent.click(screen.getByRole("button", { name: "開始聽 A–Z" }));
        view.unmount();
        await act(async () => resolveStart({ listen_session_id: "listen-1" }));
        expect(audios[0].play).not.toHaveBeenCalled();
    });

    it("regression: 建立聆聽紀錄期間連點開始聽，只送出一次請求", async () => {
        let resolveStart;
        const onStartAlphabetIntro = jest.fn(() => new Promise(resolve => { resolveStart = resolve; }));
        renderIntro({ onStartAlphabetIntro });
        const button = screen.getByRole("button", { name: "開始聽 A–Z" });
        fireEvent.click(button);
        fireEvent.click(button);
        fireEvent.click(button);
        expect(onStartAlphabetIntro).toHaveBeenCalledTimes(1);
        await act(async () => resolveStart({ listen_session_id: "listen-1" }));
        expect(audios[0].play).toHaveBeenCalledTimes(1);
    });

    it("建立聆聽紀錄失敗會顯示錯誤，按鈕可再按", async () => {
        const onStartAlphabetIntro = jest.fn().mockRejectedValueOnce(new Error("網路中斷")).mockResolvedValueOnce({ listen_session_id: "listen-2" });
        renderIntro({ onStartAlphabetIntro });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "開始聽 A–Z" })));
        expect(screen.getByRole("alert")).toHaveTextContent("網路中斷");
        expect(audios[0].play).not.toHaveBeenCalled();
        const button = screen.getByRole("button", { name: "開始聽 A–Z" });
        expect(button).toBeEnabled();
        await act(async () => fireEvent.click(button));
        expect(onStartAlphabetIntro).toHaveBeenCalledTimes(2);
        expect(audios[0].play).toHaveBeenCalledTimes(1);
    });

    it("完成聆聽紀錄被拒絕時不會解鎖挑戰，並請學生再聽一次", async () => {
        const onStartAlphabetIntro = jest.fn().mockResolvedValue({ listen_session_id: "listen-1" });
        const onCompleteAlphabetIntro = jest.fn().mockRejectedValue(new Error("聽太快了，請再聽一次"));
        renderIntro({ onStartAlphabetIntro, onCompleteAlphabetIntro });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "開始聽 A–Z" })));
        await act(async () => audios[0].onended());
        expect(onCompleteAlphabetIntro).toHaveBeenCalledWith("listen-1");
        expect(screen.getByRole("alert")).toHaveTextContent("聽太快了，請再聽一次");
        expect(screen.getByRole("button", { name: "開始挑戰" })).toBeDisabled();
    });

    it("開始挑戰會停止還在播放的導聽", async () => {
        renderIntro({ challenge: { ...challenge, alphabet_audio: { ...alphabetAudio, intro_listen_completed: true } }, challengeMode: "easy" });
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "重新聽 A–Z" })));
        const audio = audios[0];
        audio.pause.mockClear();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "開始挑戰" })));
        expect(audio.pause).toHaveBeenCalled();
        expect(audio.onended).toBeNull();
        expect(screen.getByText("麥克風已開啟")).toBeInTheDocument();
    });
});
