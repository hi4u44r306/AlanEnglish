import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { toast } from "react-toastify";
import MusicPlayer from "./MusicPlayer";
import { recordTrackPlay, startListeningSession } from "../../services/listeningService";

// 播放器控制情境：教材卡片的播放／暫停、離開頁面、換曲、背景分頁、手機全螢幕按鈕、
// 播放被瀏覽器擋下、快速連按。名稱以 regression: 開頭的是這次實際修好的 bug。
const mockDispatch = jest.fn();
jest.mock("react-redux", () => ({ useDispatch: () => mockDispatch }));
jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), info: jest.fn() } }));
jest.mock("../../auth/AuthContext", () => {
    const user = {};
    return { useAuth: () => ({ firebaseUser: user, role: "student" }) };
});
jest.mock("../../services/listeningService", () => ({ startListeningSession: jest.fn(), recordTrackPlay: jest.fn() }));
jest.mock("../../services/contentAccessService", () => ({ getAccessibleBook: jest.fn() }));
jest.mock("../../services/learningActivityService", () => ({ recordListeningPause: jest.fn(() => Promise.resolve()) }));
jest.mock("react-h5-audio-player", () => {
    const React = require("react");
    return {
        __esModule: true, RHAP_UI: {},
        default: React.forwardRef((props, ref) => {
            const audio = React.useRef(null);
            React.useImperativeHandle(ref, () => ({ audio }));
            return <audio data-testid="audio" ref={audio} src={props.src} onPlay={props.onPlay} onPause={props.onPause} onEnded={props.onEnded} />;
        })
    };
});

const queue = [1, 2, 3].map(id => ({ id, page: `P${id}`, bookname: "Workbook 2", audioURL: `local-${id}.wav` }));
const first = { ...queue[0], playbackQueue: queue };
const statusCalls = () => mockDispatch.mock.calls
    .map(([action]) => action)
    .filter(action => action?.type === "SET_PLAY_PAUSE_STATUS")
    .map(action => action.payload);
const trackChanges = () => mockDispatch.mock.calls
    .map(([action]) => action)
    .filter(action => action?.type === "SET_CURR_PLAYING")
    .map(action => action.payload.id);
const visibility = state => act(() => {
    Object.defineProperty(document, "visibilityState", { configurable: true, value: state });
    document.dispatchEvent(new Event("visibilitychange"));
});
const deferred = () => {
    let resolve;
    const promise = new Promise(done => { resolve = done; });
    return { promise, resolve };
};

beforeEach(() => {
    jest.clearAllMocks();
    localStorage.clear();
    visibility("visible");
    startListeningSession.mockResolvedValue({ session: { id: "session" } });
    recordTrackPlay.mockResolvedValue({ counted: true, progress: { track_id: 1, play_count: 1 } });
    jest.spyOn(window, "requestAnimationFrame").mockImplementation(() => 0);
    jest.spyOn(window, "cancelAnimationFrame").mockImplementation(() => {});
    jest.spyOn(HTMLMediaElement.prototype, "play").mockImplementation(function () {
        Object.defineProperty(this, "paused", { configurable: true, value: false });
        fireEvent.play(this);
        return Promise.resolve();
    });
    jest.spyOn(HTMLMediaElement.prototype, "pause").mockImplementation(function () {
        Object.defineProperty(this, "paused", { configurable: true, value: true });
        fireEvent.pause(this);
    });
    jest.spyOn(console, "log").mockImplementation(() => {});
    jest.spyOn(console, "warn").mockImplementation(() => {});
});
afterEach(() => jest.restoreAllMocks());

const ui = (props = {}) => (
    <MusicPlayer music={first} requestedPlaying requestedTrackId={1} {...props} />
);
const begin = async (props = {}) => {
    const result = render(ui(props));
    const audio = screen.getByTestId("audio");
    Object.defineProperty(audio, "duration", { configurable: true, value: 100 });
    await act(() => audio.play());
    mockDispatch.mockClear();
    HTMLMediaElement.prototype.play.mockClear();
    HTMLMediaElement.prototype.pause.mockClear();
    return { ...result, audio };
};

describe("教材卡片的播放／暫停", () => {
    test("regression: 卡片按暫停，播放器的聲音真的停下來", async () => {
        const { audio, rerender } = await begin();
        rerender(ui({ requestedPlaying: false }));
        expect(audio.paused).toBe(true);
        expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
    });

    test("regression: 卡片再按播放，播放器真的從原位置繼續", async () => {
        const { audio, rerender } = await begin();
        audio.currentTime = 37;
        rerender(ui({ requestedPlaying: false }));
        await act(async () => rerender(ui({ requestedPlaying: true })));
        expect(audio.paused).toBe(false);
        expect(audio.currentTime).toBe(37);
    });

    test("快速連按暫停／播放四次，最後狀態跟最後一次一致，而且沒有重複播放", async () => {
        const { audio, rerender } = await begin();
        for (const requested of [false, true, false, true]) {
            // eslint-disable-next-line no-await-in-loop
            await act(async () => rerender(ui({ requestedPlaying: requested })));
        }
        expect(audio.paused).toBe(false);
        expect(HTMLMediaElement.prototype.play).toHaveBeenCalledTimes(2);
        expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(2);
    });

    test("同一個要求重複送出（狀態沒變）不會多做事", async () => {
        const { rerender } = await begin();
        rerender(ui({ requestedPlaying: true }));
        rerender(ui({ requestedPlaying: true }));
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
        expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled();
    });

    test("剛掛載時不會因為 Redux 狀態再多叫一次播放（避免重複出聲）", () => {
        render(ui());
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });

    test("換曲途中（卡片要求的曲目還沒進播放器）不會先把舊曲目播出來", async () => {
        const { audio, rerender } = await begin();
        rerender(ui({ requestedPlaying: false }));
        HTMLMediaElement.prototype.play.mockClear();
        await act(async () => rerender(ui({ requestedPlaying: true, requestedTrackId: 2 })));
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
        expect(audio.paused).toBe(true);
    });

    test("口說挑戰中按卡片播放不會出聲，按鈕改回「播放」", async () => {
        const { audio, rerender } = await begin();
        await act(async () => rerender(ui({ pausePlayback: true, requestedPlaying: false })));
        mockDispatch.mockClear();
        HTMLMediaElement.prototype.play.mockClear();
        await act(async () => rerender(ui({ pausePlayback: true, requestedPlaying: true })));
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
        expect(audio.paused).toBe(true);
        expect(statusCalls()).toContain(false);
    });

    test("背景分頁時按卡片播放不會出聲", async () => {
        const { audio, rerender } = await begin();
        rerender(ui({ requestedPlaying: false }));
        visibility("hidden");
        HTMLMediaElement.prototype.play.mockClear();
        await act(async () => rerender(ui({ requestedPlaying: true })));
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
        expect(audio.paused).toBe(true);
        expect(statusCalls()).toContain(false);
    });

    test("regression: iPhone 擋下播放時，卡片不能一直顯示「正在播放」", async () => {
        const { audio, rerender } = await begin();
        rerender(ui({ requestedPlaying: false }));
        mockDispatch.mockClear();
        HTMLMediaElement.prototype.play.mockImplementationOnce(() => {
            const error = new Error("The request is not allowed");
            error.name = "NotAllowedError";
            return Promise.reject(error);
        });
        await act(async () => rerender(ui({ requestedPlaying: true })));
        expect(audio.paused).toBe(true);
        expect(statusCalls()).toEqual([false]);
    });
});

describe("離開頁面與換曲", () => {
    test("regression: 離開頁面（播放器卸載）時聲音一定停止", async () => {
        const { audio, unmount } = await begin();
        expect(audio.paused).toBe(false);
        unmount();
        expect(HTMLMediaElement.prototype.pause).toHaveBeenCalledTimes(1);
        expect(audio.paused).toBe(true);
    });

    test("已暫停時離開頁面不會多呼叫 pause", async () => {
        const { audio, unmount } = await begin();
        act(() => audio.pause());
        HTMLMediaElement.prototype.pause.mockClear();
        unmount();
        expect(HTMLMediaElement.prototype.pause).not.toHaveBeenCalled();
    });

    test("regression: 播完後正在存紀錄時離開頁面，不會在背景自動跳下一首", async () => {
        const save = deferred();
        recordTrackPlay.mockReturnValueOnce(save.promise);
        const { audio, unmount } = await begin();
        fireEvent.ended(audio);
        unmount();
        HTMLMediaElement.prototype.play.mockClear();
        await act(async () => { save.resolve({ counted: true }); await save.promise; });
        expect(trackChanges()).toEqual([]);
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });

    test("regression: 開啟重複播放、播完存紀錄時離開頁面，不會在背景重新播放", async () => {
        const save = deferred();
        recordTrackPlay.mockReturnValueOnce(save.promise);
        const { audio, unmount } = await begin();
        fireEvent.click(screen.getByRole("button", { name: "展開播放器" }));
        fireEvent.click(screen.getByRole("button", { name: "更多播放設定" }));
        fireEvent.click(screen.getByRole("button", { name: /重複播放/ }));
        expect(screen.getByRole("button", { name: /重複播放/ })).toHaveAttribute("aria-pressed", "true");
        fireEvent.ended(audio);
        unmount();
        HTMLMediaElement.prototype.play.mockClear();
        await act(async () => { save.resolve({ counted: true }); await save.promise; });
        expect(HTMLMediaElement.prototype.play).not.toHaveBeenCalled();
    });

    test("regression: 播完後存紀錄期間孩子自己換了別首，不會再被自動跳走", async () => {
        const save = deferred();
        recordTrackPlay.mockReturnValueOnce(save.promise);
        const { audio, rerender } = await begin();
        fireEvent.ended(audio);
        rerender(ui({ music: { ...queue[2], playbackQueue: queue }, requestedTrackId: 3 }));
        mockDispatch.mockClear();
        await act(async () => { save.resolve({ counted: true }); await save.promise; });
        expect(trackChanges()).toEqual([]);
    });

    test("regression: 播完後存紀錄期間進入口說挑戰，不會自動播下一首", async () => {
        const save = deferred();
        recordTrackPlay.mockReturnValueOnce(save.promise);
        const { audio, rerender } = await begin();
        fireEvent.ended(audio);
        rerender(ui({ pausePlayback: true }));
        mockDispatch.mockClear();
        await act(async () => { save.resolve({ counted: true }); await save.promise; });
        expect(trackChanges()).toEqual([]);
    });

    test("正常播完（沒有離開）仍會自動播下一首", async () => {
        const { audio } = await begin();
        await act(async () => { fireEvent.ended(audio); });
        expect(trackChanges()).toEqual([2]);
    });

    test("存紀錄失敗（網路錯誤）仍會自動播下一首，並提示紀錄失敗", async () => {
        recordTrackPlay.mockRejectedValueOnce(new Error("Network down"));
        jest.spyOn(console, "error").mockImplementation(() => {});
        const { audio } = await begin();
        await act(async () => { fireEvent.ended(audio); });
        expect(toast.error).toHaveBeenCalledWith(expect.stringContaining("Network down"), expect.anything());
        expect(trackChanges()).toEqual([2]);
    });
});

describe("手機全螢幕播放器", () => {
    const openOverlay = () => fireEvent.click(screen.getByRole("button", { name: "展開播放器" }));

    test("暫停鍵真的暫停，再按真的播放", async () => {
        const { audio } = await begin();
        openOverlay();
        const overlay = screen.getByRole("dialog", { name: "全螢幕播放器" });
        fireEvent.click(overlay.querySelector(".mobile-overlay-play"));
        expect(audio.paused).toBe(true);
        expect(overlay.querySelector(".mobile-overlay-play")).toHaveAttribute("aria-label", "播放");
        await act(async () => fireEvent.click(overlay.querySelector(".mobile-overlay-play")));
        expect(audio.paused).toBe(false);
        expect(overlay.querySelector(".mobile-overlay-play")).toHaveAttribute("aria-label", "暫停");
    });

    test("regression: 播放被擋下時顯示提示並把按鈕改回「播放」，不會出現未處理錯誤", async () => {
        const { audio } = await begin();
        openOverlay();
        const overlay = screen.getByRole("dialog", { name: "全螢幕播放器" });
        fireEvent.click(overlay.querySelector(".mobile-overlay-play"));
        mockDispatch.mockClear();
        HTMLMediaElement.prototype.play.mockImplementationOnce(() => Promise.reject(new Error("blocked")));
        await act(async () => fireEvent.click(overlay.querySelector(".mobile-overlay-play")));
        expect(audio.paused).toBe(true);
        expect(toast.error).toHaveBeenCalledWith("暫時無法播放，請再按播放重試");
        expect(statusCalls()).toEqual([false]);
    });

    test("下一首／上一首會繞圈，最後一首的下一首是第一首", async () => {
        await begin();
        openOverlay();
        const overlay = screen.getByRole("dialog", { name: "全螢幕播放器" });
        fireEvent.click(overlay.querySelector('button[aria-label="上一首"]'));
        expect(trackChanges()).toEqual([3]);
    });

    test("連按兩次下一首，依序換兩首而不是停在同一首", async () => {
        const { rerender } = await begin();
        openOverlay();
        fireEvent.click(screen.getByRole("dialog", { name: "全螢幕播放器" }).querySelector('button[aria-label="下一首"]'));
        rerender(ui({ music: mockDispatch.mock.calls.map(([a]) => a).find(a => a.type === "SET_CURR_PLAYING").payload, requestedTrackId: 2 }));
        fireEvent.click(screen.getByRole("dialog", { name: "全螢幕播放器" }).querySelector('button[aria-label="下一首"]'));
        expect(trackChanges()).toEqual([2, 3]);
    });

    test("Escape 縮小全螢幕播放器並還原背景捲動", async () => {
        await begin();
        document.body.style.overflow = "auto";
        openOverlay();
        expect(document.body.style.overflow).toBe("hidden");
        fireEvent.keyDown(window, { key: "Escape" });
        expect(screen.queryByRole("dialog", { name: "全螢幕播放器" })).not.toBeInTheDocument();
        expect(document.body.style.overflow).toBe("auto");
    });

    test("全螢幕開著時離開頁面，背景捲動會被還原", async () => {
        const { unmount } = await begin();
        document.body.style.overflow = "";
        openOverlay();
        unmount();
        expect(document.body.style.overflow).toBe("");
    });

    test("regression: 曲目缺少 id 時播放器不會當掉", () => {
        render(<MusicPlayer music={{ page: "P1", bookname: "Workbook 2", audioURL: "local-x.wav" }} />);
        expect(screen.getByTestId("audio")).toBeInTheDocument();
    });

    test("regression: 沒有曲目時不顯示播放器（也不會當掉）", () => {
        const { container } = render(<MusicPlayer music={null} />);
        expect(container).toBeEmptyDOMElement();
    });
});
