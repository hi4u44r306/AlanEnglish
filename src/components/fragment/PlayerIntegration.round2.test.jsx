import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { Link, MemoryRouter, Outlet, Route, Routes, useNavigate } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import reducers from "../../reducers/reducer";
import { clearStudentPageCache } from "../../services/studentPageCache";
import { learningResumePath } from "../../services/studentLearningResume";
import { SPEAKING_FOCUS_KEY } from "../../hooks/useSpeakingFocusLock";
import Containerfull from "./Containerfull";
import Playlist from "./Playlist";
import { getAccessibleBook } from "../../services/contentAccessService";
import { getBookPlaybackProgress, recordTrackPlay, startListeningSession } from "../../services/listeningService";

// 整合測試：真的 Redux store + 真的 Containerfull、MusicPlayer、Playlist、MusicCard。
// 只把瀏覽器做不到的部分換掉：react-h5-audio-player（換成真的 <audio>）、登入狀態、後端服務、
// HTMLMediaElement 的 play/pause，以及與播放器無關的導覽列等外框元件。
// 名稱以 regression: 開頭的是這一輪找到並修好的 bug。

jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), info: jest.fn(), success: jest.fn() } }));
jest.mock("./MainNavbar", () => () => <nav data-testid="navbar" />);
jest.mock("./GuidedTour", () => () => null);
jest.mock("./ConversationUXGuard", () => () => null);
jest.mock("./ConversationHintCoach", () => () => null);
jest.mock("./MobileOffcanvasScrollGuard", () => () => null);
jest.mock("./AssignmentShortcut", () => () => null);
jest.mock("./LessonVideoDialog", () => () => null);
const mockUser = { uid: "integration-student" };
jest.mock("../../auth/AuthContext", () => ({
    useAuth: () => ({ firebaseUser: mockUser, role: "student", authLoading: false, studentProfile: { class: "E3", learner_type: "academy_student" } })
}));
jest.mock("../../services/listeningService", () => ({
    startListeningSession: jest.fn(),
    recordTrackPlay: jest.fn(),
    getBookPlaybackProgress: jest.fn()
}));
jest.mock("../../services/contentAccessService", () => ({ getAccessibleBook: jest.fn() }));
jest.mock("../../services/assignmentService", () => ({ getStudentAssignments: jest.fn(() => Promise.resolve({ assignments: [] })) }));
jest.mock("../../services/learningActivityService", () => ({
    recordListeningPause: jest.fn(() => Promise.resolve()),
    recordSpeakingAttention: jest.fn(() => Promise.resolve())
}));
// 模擬 react-h5-audio-player 會影響播放的行為：掛載時 autoPlay、換 src 時 autoPlayAfterSrcChange
// 會呼叫 play()；換 src 會讓元素回到暫停（瀏覽器的 load 流程，不觸發 pause 事件）。
jest.mock("react-h5-audio-player", () => {
    const React = require("react");
    return {
        __esModule: true,
        RHAP_UI: {},
        default: React.forwardRef((props, ref) => {
            const audio = React.useRef(null);
            const previousSrc = React.useRef(props.src);
            React.useImperativeHandle(ref, () => ({ audio }));
            React.useEffect(() => {
                const element = audio.current;
                Object.defineProperty(element, "duration", { configurable: true, value: 100 });
                if (props.autoPlay && props.src) element.play().catch(() => {});
                // eslint-disable-next-line react-hooks/exhaustive-deps
            }, []);
            React.useEffect(() => {
                if (previousSrc.current === props.src) return;
                previousSrc.current = props.src;
                const element = audio.current;
                Object.defineProperty(element, "paused", { configurable: true, value: true });
                Object.defineProperty(element, "ended", { configurable: true, value: false });
                element.currentTime = 0;
                if (props.autoPlayAfterSrcChange) element.play().catch(() => {});
            }, [props.src, props.autoPlayAfterSrcChange]);
            return (
                <div>
                    <audio data-testid="audio" ref={audio} src={props.src} onPlay={props.onPlay} onPause={props.onPause} onEnded={props.onEnded} />
                    <button type="button" onClick={() => (audio.current.paused ? audio.current.play().catch(() => {}) : audio.current.pause())}>播放器按鈕</button>
                    <button type="button" onClick={props.onClickNext}>播放器下一首</button>
                </div>
            );
        })
    };
});

const tracksOf = (bookId, ids) => ids.map(id => ({ id, book_id: bookId, title: `Track ${id}`, music_name: `Track ${id}`, page: `P.${id}`, audio_url: `signed-${id}` }));
const BOOKS = {
    W1: { book: { id: 1, code: "W1", name: "Workbook 1" }, tracks: tracksOf(1, [1, 2, 3]) },
    W2: { book: { id: 2, code: "W2", name: "Workbook 2" }, tracks: tracksOf(2, [21, 22]) }
};

let navigateRef = null;
function NavigationProbe() {
    navigateRef = useNavigate();
    return null;
}
const Page = ({ title }) => <section><h1>{title}</h1><Link to={learningResumePath({ code: "W1" }, { trackId: "3" })}>接著聽 Workbook 1 P.3</Link></section>;

let playStarts;
let playMode;

const mount = (initialPath = "/student/books/W1") => {
    const store = configureStore({ reducer: reducers, middleware: getDefault => getDefault({ serializableCheck: false, immutableCheck: false }) });
    const view = render(
        <Provider store={store}>
            <MemoryRouter initialEntries={[initialPath]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
                <NavigationProbe />
                <Routes>
                    <Route element={<Containerfull><Outlet /></Containerfull>}>
                        <Route path="/student/books/:playlistId" element={<Playlist />} />
                        <Route path="/student/settings" element={<Page title="設定頁" />} />
                        <Route path="/student/leaderboard" element={<Page title="排行榜" />} />
                        <Route path="/student/speaking-challenges/*" element={<Page title="口說大挑戰" />} />
                        <Route path="/student/word-island" element={<Page title="單字島" />} />
                    </Route>
                    <Route path="/" element={<Page title="公開首頁" />} />
                </Routes>
            </MemoryRouter>
        </Provider>
    );
    return { store, ...view };
};

const flush = async () => {
    await act(async () => {
        for (let round = 0; round < 4; round += 1) {
            // eslint-disable-next-line no-await-in-loop
            await new Promise(resolve => setTimeout(resolve, 0));
        }
    });
};
const go = async path => {
    await act(async () => { navigateRef(path); });
    await flush();
};
const card = name => screen.getByRole("button", { name: new RegExp(`^(播放|暫停) ${name}$`) });
const clickCard = async name => {
    await act(async () => { fireEvent.click(card(name)); });
    await flush();
};
const audios = () => screen.queryAllByTestId("audio");
const theAudio = () => {
    const list = audios();
    expect(list).toHaveLength(1);
    return list[0];
};
const status = store => store.getState().musicReducer.playingStatus;
const finishTrack = async audio => {
    await act(async () => {
        Object.defineProperty(audio, "ended", { configurable: true, value: true });
        audio.currentTime = 100;
        Object.defineProperty(audio, "paused", { configurable: true, value: true });
        fireEvent.pause(audio);
        fireEvent.ended(audio);
    });
    await flush();
};
const openBook = async store => {
    await screen.findAllByRole("button", { name: /^播放 Track/ });
    return store;
};

beforeEach(() => {
    jest.clearAllMocks();
    clearStudentPageCache();
    sessionStorage.clear();
    localStorage.clear();
    navigateRef = null;
    playStarts = [];
    playMode = "ok";
    Object.defineProperty(document, "visibilityState", { configurable: true, value: "visible" });
    getAccessibleBook.mockImplementation((_user, code) => Promise.resolve(BOOKS[code]));
    getBookPlaybackProgress.mockResolvedValue({ progress: [] });
    startListeningSession.mockResolvedValue({ session: { id: "session" } });
    recordTrackPlay.mockResolvedValue({ counted: true, progress: null });
    jest.spyOn(window, "requestAnimationFrame").mockImplementation(callback => { callback(); return 1; });
    jest.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    jest.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function play() {
        if (playMode === "reject") {
            const error = new Error("blocked");
            error.name = "NotAllowedError";
            return Promise.reject(error);
        }
        // 已在播放時再叫 play() 不會再觸發 play 事件（和瀏覽器一樣）。
        if (!this.paused) return Promise.resolve();
        Object.defineProperty(this, "paused", { configurable: true, value: false });
        Object.defineProperty(this, "ended", { configurable: true, value: false });
        playStarts.push(this.getAttribute("src"));
        // 瀏覽器的 play 事件是排進工作佇列、稍後才送出；playMode "sync" 模擬事件比 React effect 早到的順序。
        if (playMode === "sync") fireEvent.play(this);
        else setTimeout(() => fireEvent.play(this), 0);
        return Promise.resolve();
    });
    jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function pause() {
        if (this.paused) return;
        Object.defineProperty(this, "paused", { configurable: true, value: true });
        fireEvent.pause(this);
    });
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
    jest.spyOn(console, "error").mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

describe("教材卡片 ↔ 播放器（真的 Redux）", () => {
    test("卡片按播放：真的出聲、只有一個 <audio>、卡片顯示暫停", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        expect(audio).toHaveAttribute("src", "signed-1");
        expect(audio.paused).toBe(false);
        expect(playStarts).toEqual(["signed-1"]);
        expect(card("Track 1")).toHaveAccessibleName("暫停 Track 1");
        expect(status(store)).toBe(true);
    });

    test("卡片按暫停：聲音停下來；再按播放從原位置繼續", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        audio.currentTime = 42;
        await clickCard("Track 1");
        expect(audio.paused).toBe(true);
        expect(card("Track 1")).toHaveAccessibleName("播放 Track 1");
        expect(screen.getByText("已暫停，可繼續聽")).toBeInTheDocument();
        await clickCard("Track 1");
        expect(audio.paused).toBe(false);
        expect(audio.currentTime).toBe(42);
        expect(card("Track 1")).toHaveAccessibleName("暫停 Track 1");
    });

    test("快速連按卡片七次：聲音和卡片永遠一致，最後是播放中", async () => {
        const { store } = mount();
        await openBook(store);
        for (let index = 0; index < 7; index += 1) {
            // eslint-disable-next-line no-await-in-loop
            await act(async () => { fireEvent.click(card("Track 1")); });
            const list = audios();
            if (list.length) expect(list[0].paused).toBe(!status(store));
        }
        await flush();
        const audio = theAudio();
        expect(status(store)).toBe(true);
        expect(audio.paused).toBe(false);
        expect(card("Track 1")).toHaveAccessibleName("暫停 Track 1");
    });

    test("播放中換另一首：只換成新曲目，舊曲目不會被重播，仍只有一個 <audio>", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        await clickCard("Track 2");
        expect(theAudio()).toBe(audio);
        expect(audio).toHaveAttribute("src", "signed-2");
        expect(audio.paused).toBe(false);
        expect(playStarts).toEqual(["signed-1", "signed-2"]);
        expect(card("Track 1")).toHaveAccessibleName("播放 Track 1");
        expect(card("Track 2")).toHaveAccessibleName("暫停 Track 2");
    });

    test("暫停中換另一首：新曲目開始播，舊曲目不出聲", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        await clickCard("Track 1");
        await clickCard("Track 3");
        const audio = theAudio();
        expect(audio).toHaveAttribute("src", "signed-3");
        expect(audio.paused).toBe(false);
        expect(playStarts).toEqual(["signed-1", "signed-3"]);
        expect(status(store)).toBe(true);
    });

    test("play() 被瀏覽器擋下：卡片改回「播放」，沒有假裝在播", async () => {
        const { store } = mount();
        await openBook(store);
        playMode = "reject";
        await clickCard("Track 1");
        expect(theAudio().paused).toBe(true);
        expect(status(store)).toBe(false);
        expect(card("Track 1")).toHaveAccessibleName("播放 Track 1");
        playMode = "ok";
        await clickCard("Track 1");
        expect(theAudio().paused).toBe(false);
        expect(card("Track 1")).toHaveAccessibleName("暫停 Track 1");
    });
});

describe("換頁", () => {
    test("一般頁面之間換頁：繼續播放（設計如此），同一個 <audio> 不重播", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        HTMLMediaElement.prototype.pause.mockClear();
        await go("/student/settings");
        await go("/student/leaderboard");
        expect(theAudio()).toBe(audio);
        expect(audio.paused).toBe(false);
        expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled();
        expect(playStarts).toEqual(["signed-1"]);
        expect(status(store)).toBe(true);
    });

    test.each([
        ["口說大挑戰", "/student/speaking-challenges/11?mode=easy"],
        ["口說地圖", "/student/speaking-challenges"],
        ["單字島", "/student/word-island"]
    ])("進入%s會暫停並隱藏播放器；離開後不會自己恢復播放", async (_label, path) => {
        const { store, container } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        await go(path);
        expect(audio.paused).toBe(true);
        expect(container.querySelector("footer.app-player")).toHaveAttribute("hidden");
        expect(status(store)).toBe(false);
        HTMLMediaElement.prototype.play.mockClear();
        await go("/student/books/W1");
        await screen.findByRole("button", { name: /Track 1$/ });
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
        expect(theAudio().paused).toBe(true);
        expect(card("Track 1")).toHaveAccessibleName("播放 Track 1");
    });

    test("口說聽力準備頁：進入時先停掉別本教材；離開（卸載）時暫停，且不會自己恢復", async () => {
        const { store } = mount("/student/books/W2");
        await openBook(store);
        await clickCard("Track 21");
        const audio = theAudio();
        await go("/student/books/W1?speaking=11&mode=easy&tracks=1,2");
        await screen.findByText("本關聽力準備");
        expect(audio.paused).toBe(true);
        expect(status(store)).toBe(false);
        await clickCard("Track 2");
        expect(audio).toHaveAttribute("src", "signed-2");
        expect(audio.paused).toBe(false);
        // 30 分鐘鎖定到期（或回到原關卡）之後才能離開；這裡只驗證 Playlist 卸載會暫停。
        sessionStorage.removeItem(SPEAKING_FOCUS_KEY);
        HTMLMediaElement.prototype.play.mockClear();
        await go("/student/settings");
        expect(screen.getByRole("heading", { name: "設定頁" })).toBeInTheDocument();
        expect(audio.paused).toBe(true);
        expect(status(store)).toBe(false);
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });

    test("「接著聽」只帶到那一首並標示，不自動播放；按播放後只播那一首一次", async () => {
        const { store } = mount("/student/settings");
        await act(async () => { fireEvent.click(screen.getByRole("link", { name: "接著聽 Workbook 1 P.3" })); });
        await flush();
        expect(await screen.findByText("已找到上次學習的音檔，按「播放」即可開始。")).toBeInTheDocument();
        expect(audios()).toHaveLength(0);
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
        await clickCard("Track 3");
        expect(theAudio()).toHaveAttribute("src", "signed-3");
        expect(playStarts).toEqual(["signed-3"]);
        expect(store.getState().musicReducer.playing.id).toBe(3);
    });

    test("別本正在播時按「接著聽」：原本的聲音繼續，不會多播或換曲", async () => {
        const { store } = mount("/student/books/W2");
        await openBook(store);
        await clickCard("Track 21");
        await go("/student/settings");
        await act(async () => { fireEvent.click(screen.getByRole("link", { name: "接著聽 Workbook 1 P.3" })); });
        await flush();
        await screen.findByText("已找到上次學習的音檔，按「播放」即可開始。");
        const audio = theAudio();
        expect(audio).toHaveAttribute("src", "signed-21");
        expect(audio.paused).toBe(false);
        expect(playStarts).toEqual(["signed-21"]);
        expect(card("Track 3")).toHaveAccessibleName("播放 Track 3");
    });

    test("regression: 離開登入後區域（播放器整個卸載）會停聲；回來時不會自己從頭播", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        await go("/");
        expect(screen.getByRole("heading", { name: "公開首頁" })).toBeInTheDocument();
        expect(audio.paused).toBe(true);
        expect(audios()).toHaveLength(0);
        // 聲音已停，Redux 不能還記著「正在播放」（卡片會顯示「正在聆聽」）。
        expect(status(store)).toBe(false);
        HTMLMediaElement.prototype.play.mockClear();
        await go("/student/books/W1");
        await screen.findByRole("button", { name: /Track 1$/ });
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
        expect(theAudio().paused).toBe(true);
        expect(card("Track 1")).toHaveAccessibleName("播放 Track 1");
        await clickCard("Track 1");
        expect(theAudio().paused).toBe(false);
    });

    test("整個畫面卸載（登出）會停聲", async () => {
        const { store, unmount } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        unmount();
        expect(audio.paused).toBe(true);
    });
});

describe("自動播下一首與防掛機", () => {
    test("播完自動換下一首，卡片跟著換", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        await finishTrack(audio);
        expect(audio).toHaveAttribute("src", "signed-2");
        expect(audio.paused).toBe(false);
        expect(card("Track 1")).toHaveAccessibleName("播放 Track 1");
        expect(card("Track 2")).toHaveAccessibleName("暫停 Track 2");
        expect(store.getState().musicReducer.playing.id).toBe(2);
        expect(playStarts).toEqual(["signed-1", "signed-2"]);
    });

    test("連續自動播完 5 首後跳出「還在學習嗎？」，聲音停、卡片顯示播放", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        for (let index = 0; index < 5; index += 1) {
            expect(screen.queryByRole("dialog", { name: "確認仍在學習" })).not.toBeInTheDocument();
            // eslint-disable-next-line no-await-in-loop
            await finishTrack(audio);
        }
        expect(screen.getByRole("dialog", { name: "確認仍在學習" })).toBeInTheDocument();
        expect(audio.paused).toBe(true);
        expect(status(store)).toBe(false);
        expect(store.getState().musicReducer.noInteractionCount).toBe(5);
        expect(localStorage.getItem("ae-no-interaction")).toBe("5");
        const current = store.getState().musicReducer.playing;
        expect(card(`Track ${current.id}`)).toHaveAccessibleName(`播放 Track ${current.id}`);
        // 注意力確認開著時按卡片播放也不能出聲。
        HTMLMediaElement.prototype.play.mockClear();
        await clickCard(`Track ${current.id}`);
        expect(audio.paused).toBe(true);
        expect(status(store)).toBe(false);
        within(screen.getByRole("dialog", { name: "確認仍在學習" })).getByRole("button");
    });

    test("regression: 按播放器的「下一首」之後，再按播放器暫停，卡片要跟著顯示「播放」", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        playMode = "sync";
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "播放器下一首" })); });
        await flush();
        expect(audio).toHaveAttribute("src", "signed-2");
        expect(audio.paused).toBe(false);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "播放器按鈕" })); });
        await flush();
        expect(audio.paused).toBe(true);
        expect(status(store)).toBe(false);
        expect(card("Track 2")).toHaveAccessibleName("播放 Track 2");
    });

    test("regression: 自動換下一首後再按播放器暫停，卡片也要顯示「播放」", async () => {
        const { store } = mount();
        await openBook(store);
        await clickCard("Track 1");
        const audio = theAudio();
        playMode = "sync";
        await finishTrack(audio);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "播放器按鈕" })); });
        await flush();
        expect(audio.paused).toBe(true);
        expect(status(store)).toBe(false);
        expect(card("Track 2")).toHaveAccessibleName("播放 Track 2");
    });
});

test("沒有播放任何東西時不會出現播放器，也不會呼叫 play()", async () => {
    mount();
    await waitFor(() => expect(screen.getAllByRole("button", { name: /^播放 Track/ })).toHaveLength(3));
    expect(audios()).toHaveLength(0);
    expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
});
