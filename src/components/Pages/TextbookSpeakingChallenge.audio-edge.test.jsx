import React from "react";
import { clearStudentPageCache } from "../../services/studentPageCache";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import TextbookSpeakingChallenge from "./TextbookSpeakingChallenge";
import { getSpeakingChallengeSet } from "../../services/speakingChallengeService";

// 只測示範音檔（playModelAudio）的播放邊界。
const mockFirebaseUser = { uid: "staff", getIdToken: jest.fn() };
let mockRole = "admin";
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => ({ firebaseUser: mockFirebaseUser, role: mockRole }) }));
jest.mock("../../services/speakingChallengeService", () => ({
    completeSpeakingChallengeQuestion: jest.fn(), getSpeakingChallengeCatalog: jest.fn(), getSpeakingChallengeSet: jest.fn(), startSpeakingFoundationRound: jest.fn()
}));
jest.mock("./SpeakingPracticeSteps", () => function Practice({ question, audioWorking, onPlayAudio }) {
    return <div>
        <span data-testid="practice-question">{question.id}</span>
        <button type="button" disabled={audioWorking} onClick={onPlayAudio}>{audioWorking ? "播放中…" : "聽回答範例"}</button>
    </div>;
});

const challenge = {
    id: 7, title: "自我介紹", topic: "Names", difficulty: "E1", books: { name: "Workbook 1" },
    speaking_questions: [
        { id: 9, sort_order: 0, question_text: "What's your name?", model_answer: "My name is Alan.", model_audio_url: "https://r2.example/q9.mp3", progress_status: "opened" },
        { id: 10, sort_order: 1, question_text: "How old are you?", model_answer: "I am ten.", model_audio_url: "https://r2.example/q10.mp3", progress_status: "opened" }
    ]
};

let audios;
let playImpl;
const listeners = audio => (type, handler) => { audio.handlers[type] = handler; };

const renderPage = () => render(<MemoryRouter initialEntries={["/student/speaking-challenges/7"]}><Routes>
    <Route path="/student/speaking-challenges/:questionSetId" element={<TextbookSpeakingChallenge />} />
    <Route path="/student/speaking-challenges/book/:bookKey" element={<p>地圖</p>} />
    <Route path="/student/speaking-challenges" element={<p>教材總覽</p>} />
</Routes></MemoryRouter>);

describe("TextbookSpeakingChallenge model audio edges", () => {
    const originalAudio = global.Audio;
    beforeEach(() => {
        clearStudentPageCache();
        jest.clearAllMocks();
        mockRole = "admin";
        audios = [];
        playImpl = () => Promise.resolve();
        getSpeakingChallengeSet.mockResolvedValue({ challenge });
        global.Audio = jest.fn().mockImplementation(url => {
            const audio = { url, handlers: {}, pause: jest.fn(), play: jest.fn(() => playImpl(audio)) };
            audio.addEventListener = jest.fn(listeners(audio));
            audios.push(audio);
            return audio;
        });
    });
    afterEach(() => { global.Audio = originalAudio; });

    const playButton = () => screen.getByRole("button", { name: /聽回答範例|播放中…/ });

    it("播放中按鈕鎖住，連點不會疊出第二個聲音；播完才可再按", async () => {
        renderPage();
        await screen.findByText("What's your name?");
        await act(async () => fireEvent.click(playButton()));
        fireEvent.click(playButton());
        expect(global.Audio).toHaveBeenCalledTimes(1);
        expect(playButton()).toBeDisabled();
        act(() => audios[0].handlers.ended());
        expect(playButton()).toBeEnabled();
    });

    it("iPhone 拒絕播放（NotAllowedError）時顯示提示，按鈕不會卡在播放中", async () => {
        playImpl = () => Promise.reject(Object.assign(new Error("blocked"), { name: "NotAllowedError" }));
        renderPage();
        await screen.findByText("What's your name?");
        await act(async () => fireEvent.click(playButton()));
        expect(screen.getByRole("alert")).toHaveTextContent("示範暫時無法播放");
        expect(playButton()).toBeEnabled();
        expect(playButton()).toHaveTextContent("聽回答範例");
    });

    it("播放中離開頁面（unmount）會暫停音檔", async () => {
        const view = renderPage();
        await screen.findByText("What's your name?");
        await act(async () => fireEvent.click(playButton()));
        view.unmount();
        expect(audios[0].pause).toHaveBeenCalled();
    });

    it("播放中按離開這關回到地圖會暫停音檔", async () => {
        renderPage();
        await screen.findByText("What's your name?");
        await act(async () => fireEvent.click(playButton()));
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "離開這關" })));
        expect(audios[0].pause).toHaveBeenCalled();
    });

    it("regression: 播放中切到下一題會停止上一題的示範音檔", async () => {
        renderPage();
        await screen.findByText("What's your name?");
        await act(async () => fireEvent.click(playButton()));
        fireEvent.click(screen.getByRole("button", { name: "下一題" }));
        expect(screen.getByText("How old are you?")).toBeInTheDocument();
        expect(audios[0].pause).toHaveBeenCalled();
    });

    it("regression: 上一題被中斷的 play() 不會在新題目顯示錯誤或清掉播放狀態", async () => {
        let rejectFirst;
        playImpl = () => new Promise((_, reject) => { rejectFirst = reject; });
        renderPage();
        await screen.findByText("What's your name?");
        fireEvent.click(playButton());
        fireEvent.click(screen.getByRole("button", { name: "下一題" }));
        const firstReject = rejectFirst;
        playImpl = () => new Promise(() => { });
        fireEvent.click(playButton());
        expect(global.Audio).toHaveBeenLastCalledWith("https://r2.example/q10.mp3");
        await act(async () => firstReject(Object.assign(new Error("interrupted"), { name: "AbortError" })));
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
        expect(playButton()).toHaveTextContent("播放中…");
    });
});
