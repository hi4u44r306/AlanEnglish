import React, { useState } from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import LessonVideoDialog from "./LessonVideoDialog";
import { recordVideoWatch } from "../../services/learningActivityService";

let mockRole = "student";
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => ({ firebaseUser: { uid: "s1" }, role: mockRole }) }));
jest.mock("../../services/learningActivityService", () => ({ recordVideoWatch: jest.fn() }));

const segment = { videoId: "zqgkmTWoTYc", start: 0, end: 100 };
const PLAYING = 1;
const PAUSED = 2;

// Mirrors how MusicCard opens/closes the dialog: closing unmounts it.
function Host({ onClosed }) {
    const [open, setOpen] = useState(true);
    return <>
        <button type="button" onClick={() => setOpen(true)}>開啟</button>
        {open && <LessonVideoDialog segment={segment} title="P4" trackId={1} onClose={() => { setOpen(false); onClosed?.(); }} />}
    </>;
}

describe("LessonVideoDialog closing, unmounting and failure paths", () => {
    let player;
    let events;
    let currentTime;

    const makeYT = () => ({
        Player: jest.fn((element, options) => {
            events = options.events;
            player = {
                options,
                getCurrentTime: () => currentTime,
                getDuration: () => 100,
                pauseVideo: jest.fn(),
                destroy: jest.fn()
            };
            return player;
        })
    });

    beforeEach(() => {
        jest.useFakeTimers();
        mockRole = "student";
        currentTime = 0;
        events = null;
        player = null;
        document.body.style.overflow = "";
        recordVideoWatch.mockReset();
        recordVideoWatch.mockResolvedValue({ success: true });
        window.YT = makeYT();
    });
    afterEach(() => {
        jest.useRealTimers();
        delete window.YT;
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "visible" });
    });

    const openHost = async (props = {}) => {
        let view;
        await act(async () => { view = render(<Host {...props} />); });
        act(() => { events.onReady({ target: player }); });
        return view;
    };
    const play = () => act(() => { events.onStateChange({ data: PLAYING, target: player }); });
    const watch = seconds => {
        for (let index = 0; index < seconds; index += 1) {
            currentTime += 1;
            act(() => { jest.advanceTimersByTime(1000); });
        }
    };

    it.each([
        ["X button", () => fireEvent.click(screen.getByRole("button", { name: "關閉影片" }))],
        ["Escape key", () => fireEvent.keyDown(window, { key: "Escape" })],
        ["backdrop tap", () => fireEvent.click(document.querySelector(".lesson-video-dialog__backdrop"))]
    ])("closing with the %s while playing stops the video, the timer and restores page scroll", async (_label, close) => {
        await openHost();
        play();
        expect(document.body.style.overflow).toBe("hidden");
        const destroyed = player;
        close();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(destroyed.destroy).toHaveBeenCalledTimes(1);
        expect(document.body.style.overflow).toBe("");
        const callsBefore = recordVideoWatch.mock.calls.length;
        currentTime = 99;
        act(() => { jest.advanceTimersByTime(10000); });
        expect(recordVideoWatch.mock.calls.length).toBe(callsBefore);
        expect(jest.getTimerCount()).toBe(0);
    });

    it("other keys such as Enter do not close the video", async () => {
        const onClosed = jest.fn();
        await openHost({ onClosed });
        fireEvent.keyDown(window, { key: "Enter" });
        expect(onClosed).not.toHaveBeenCalled();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    it("rapid double tap on X closes once and does not throw", async () => {
        const onClosed = jest.fn();
        await openHost({ onClosed });
        const close = screen.getByRole("button", { name: "關閉影片" });
        fireEvent.click(close);
        fireEvent.click(close);
        expect(onClosed).toHaveBeenCalledTimes(1);
    });

    it("keeps a previous body overflow value and restores it, even across re-renders while open", async () => {
        document.body.style.overflow = "scroll";
        await openHost();
        play();
        watch(3); // progress re-renders the dialog with a new onClose each time
        expect(document.body.style.overflow).toBe("hidden");
        fireEvent.keyDown(window, { key: "Escape" });
        expect(document.body.style.overflow).toBe("scroll");
    });

    it("reopening after closing creates a fresh player and a fresh watch session", async () => {
        await openHost();
        play();
        const firstSession = recordVideoWatch.mock.calls[0][1].session_id;
        fireEvent.click(screen.getByRole("button", { name: "關閉影片" }));
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開啟" })); });
        act(() => { events.onReady({ target: player }); });
        play();
        expect(window.YT.Player).toHaveBeenCalledTimes(2);
        const starts = recordVideoWatch.mock.calls.filter(([, payload]) => payload.phase === "start");
        expect(starts).toHaveLength(2);
        expect(starts[1][1].session_id).not.toBe(firstSession);
    });

    it("pauses the lesson audio (MusicPlayer) when the video starts playing", async () => {
        const audio = document.createElement("audio");
        let paused = false;
        Object.defineProperty(audio, "paused", { configurable: true, get: () => paused });
        audio.pause = jest.fn(() => { paused = true; });
        document.body.appendChild(audio);
        await openHost();
        play();
        expect(audio.pause).toHaveBeenCalledTimes(1);
        audio.remove();
    });

    it("tab hidden while paused does nothing; tab hidden while playing pauses once and records it", async () => {
        await openHost();
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
        act(() => { document.dispatchEvent(new Event("visibilitychange")); });
        expect(player.pauseVideo).not.toHaveBeenCalled();
        play();
        act(() => { document.dispatchEvent(new Event("visibilitychange")); });
        expect(player.pauseVideo).toHaveBeenCalledTimes(1);
        expect(recordVideoWatch.mock.calls.filter(([, payload]) => payload.phase === "pause_hidden")).toHaveLength(1);
    });

    it("visibility changes after closing are ignored", async () => {
        await openHost();
        play();
        const closedPlayer = player;
        fireEvent.click(screen.getByRole("button", { name: "關閉影片" }));
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
        act(() => { document.dispatchEvent(new Event("visibilitychange")); });
        expect(closedPlayer.pauseVideo).not.toHaveBeenCalled();
        expect(recordVideoWatch.mock.calls.some(([, payload]) => payload.phase === "pause_hidden")).toBe(false);
    });

    it("pausing stops the sampling timer so paused time never counts as watched", async () => {
        await openHost();
        play();
        watch(10);
        act(() => { events.onStateChange({ data: PAUSED, target: player }); });
        currentTime = 95;
        act(() => { jest.advanceTimersByTime(60000); });
        expect(screen.getByText("已看 10%，看到 80% 就算看完")).toBeInTheDocument();
    });

    it("a rejected or throwing record service never breaks playback or the completion message", async () => {
        recordVideoWatch.mockRejectedValue(new Error("offline"));
        await openHost();
        play();
        watch(80);
        expect(screen.getByText("看完了！")).toBeInTheDocument();
        recordVideoWatch.mockImplementation(() => { throw new Error("sync failure"); });
        Object.defineProperty(document, "visibilityState", { configurable: true, get: () => "hidden" });
        expect(() => act(() => { document.dispatchEvent(new Event("visibilitychange")); })).not.toThrow();
    });

    it("player destroy throwing on close does not crash the page", async () => {
        await openHost();
        player.destroy.mockImplementation(() => { throw new Error("iframe already gone"); });
        expect(() => fireEvent.click(screen.getByRole("button", { name: "關閉影片" }))).not.toThrow();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("missing segment end uses the video duration once ready", async () => {
        let view;
        await act(async () => { view = render(<LessonVideoDialog segment={{ videoId: "abc", start: 10 }} title="P9" onClose={jest.fn()} />); });
        expect(player.options.playerVars.end).toBeUndefined();
        act(() => { events.onReady({ target: player }); });
        play();
        expect(recordVideoWatch).toHaveBeenCalledWith({ uid: "s1" }, expect.objectContaining({ phase: "start", start_seconds: 10, end_seconds: 100 }));
        view.unmount();
    });

    it("a segment without a video id renders the dialog but never loads a player", async () => {
        await act(async () => { render(<LessonVideoDialog segment={{}} title="P9" onClose={jest.fn()} />); });
        expect(window.YT.Player).not.toHaveBeenCalled();
        expect(screen.getByRole("dialog")).toBeInTheDocument();
    });

    // The next two tests exercise the real YouTube script loader. Order matters:
    // the failure test resets the module-level loader so the second test starts fresh.
    it("shows an error message when the YouTube script fails to load (offline / blocked)", async () => {
        delete window.YT;
        await act(async () => { render(<Host />); });
        const script = [...document.head.querySelectorAll("script")].find(item => item.src.includes("youtube.com/iframe_api"));
        expect(script).toBeTruthy();
        await act(async () => { script.onerror(); });
        expect(screen.getByRole("alert")).toHaveTextContent("影片暫時無法載入，請稍後再試。");
        script.remove();
    });

    it("closing before the YouTube script finishes loading never creates a player afterwards", async () => {
        delete window.YT;
        let view;
        await act(async () => { view = render(<Host />); });
        const script = [...document.head.querySelectorAll("script")].find(item => item.src.includes("youtube.com/iframe_api"));
        expect(script).toBeTruthy();
        fireEvent.click(screen.getByRole("button", { name: "關閉影片" }));
        window.YT = makeYT();
        await act(async () => { window.onYouTubeIframeAPIReady(); });
        expect(window.YT.Player).not.toHaveBeenCalled();
        expect(document.body.style.overflow).toBe("");
        script.remove();
        view.unmount();
    });
});
