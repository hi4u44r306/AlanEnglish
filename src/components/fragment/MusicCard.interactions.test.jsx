import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import musicReducer from "../../reducers/musicReducer";
import { setCurrentPlaying, setPlayPauseStatus } from "../../actions/actions";
import MusicCard from "./MusicCard";

jest.mock("./LessonVideoDialog", () => function LessonVideo({ onClose, title }) {
    return <div role="dialog" aria-label={`${title} 教學影片`}><button type="button" onClick={onClose}>關閉影片</button></div>;
});

const trackA = { id: 11, title: "Track A", page: "P22", type: "Workbook_1", audioURL: "https://r2.example/a.mp3" };
const trackB = { id: 12, title: "Track B", page: "P23", audioURL: "https://r2.example/b.mp3" };
const queue = [trackA, trackB];

const setup = (preloaded = {}) => {
    const actions = [];
    const store = configureStore({
        reducer: { musicReducer },
        preloadedState: { musicReducer: { ...musicReducer(undefined, { type: "@@init" }), ...preloaded } },
        middleware: getDefault => getDefault({ serializableCheck: false, immutableCheck: false }).concat(() => next => action => {
            actions.push(action);
            return next(action);
        })
    });
    const utils = render(
        <Provider store={store}>
            <MusicCard music={trackA} playbackQueue={queue} index={0} />
            <MusicCard music={trackB} playbackQueue={queue} index={1} />
        </Provider>
    );
    const status = () => store.getState().musicReducer;
    const playStatusActions = () => actions.filter(action => action.type === "SET_PLAY_PAUSE_STATUS").map(action => action.payload);
    return { store, actions, status, playStatusActions, ...utils };
};

const cardButton = name => screen.getByRole("button", { name: new RegExp(`^(播放|暫停|音檔暫時無法播放) ${name}$`) });

describe("MusicCard interactions with the real music store", () => {
    beforeEach(() => localStorage.clear());

    it("first click on a new track selects it with the queue and asks the player to play", () => {
        const { status, actions } = setup();
        fireEvent.click(cardButton("Track A"));
        expect(status().playing).toMatchObject({ id: 11, audioURL: trackA.audioURL, playbackQueue: queue });
        expect(status().playingStatus).toBe(true);
        expect(status().curr_margin).toBe("100px");
        expect(status().noInteractionCount).toBe(0);
        expect(localStorage.getItem("ae-no-interaction")).toBe("0");
        const types = actions.map(action => action.type);
        // The track must be chosen before the play flag flips, so the player never plays the old track.
        expect(types.indexOf("SET_CURR_PLAYING")).toBeLessThan(types.lastIndexOf("SET_PLAY_PAUSE_STATUS"));
        expect(cardButton("Track A")).toHaveAccessibleName("暫停 Track A");
    });

    it("clicking the playing track pauses it, clicking again resumes it, without re-selecting the track", () => {
        const { status, actions, playStatusActions } = setup();
        fireEvent.click(cardButton("Track A"));
        const selected = status().playing;
        fireEvent.click(cardButton("Track A"));
        expect(status().playingStatus).toBe(false);
        expect(screen.getByText("已暫停，可繼續聽")).toBeInTheDocument();
        fireEvent.click(cardButton("Track A"));
        expect(status().playingStatus).toBe(true);
        expect(status().playing).toBe(selected);
        expect(actions.filter(action => action.type === "SET_CURR_PLAYING")).toHaveLength(1);
        expect(playStatusActions()).toEqual([true, false, true]);
    });

    it("rapid clicks alternate deterministically and end in the expected state", () => {
        const { status, playStatusActions } = setup();
        const button = cardButton("Track A");
        for (let index = 0; index < 5; index += 1) fireEvent.click(button);
        expect(playStatusActions()).toEqual([true, false, true, false, true]);
        expect(status().playingStatus).toBe(true);
        fireEvent.click(button);
        expect(status().playingStatus).toBe(false);
    });

    it("rapid double click on a new track plays then pauses (never selects it twice)", () => {
        const { status, actions } = setup();
        fireEvent.doubleClick(cardButton("Track A")); // dblclick alone is not a click
        expect(status().playing).toBeNull();
        fireEvent.click(cardButton("Track A"));
        fireEvent.click(cardButton("Track A"));
        expect(actions.filter(action => action.type === "SET_CURR_PLAYING")).toHaveLength(1);
        expect(status().playingStatus).toBe(false);
    });

    it("switching to another track while one is playing selects the new track and keeps playing", () => {
        const { status } = setup();
        fireEvent.click(cardButton("Track A"));
        fireEvent.click(cardButton("Track B"));
        expect(status().playing).toMatchObject({ id: 12, playbackQueue: queue });
        expect(status().playingStatus).toBe(true);
        expect(cardButton("Track A")).toHaveAccessibleName("播放 Track A");
        expect(cardButton("Track B")).toHaveAccessibleName("暫停 Track B");
        expect(screen.getAllByText("正在聆聽")).toHaveLength(1);
    });

    it("switching to another track while the current one is paused starts the new track", () => {
        const { status } = setup();
        fireEvent.click(cardButton("Track A"));
        fireEvent.click(cardButton("Track A")); // pause A
        fireEvent.click(cardButton("Track B"));
        expect(status().playing.id).toBe(12);
        expect(status().playingStatus).toBe(true);
        expect(screen.queryByText("已暫停，可繼續聽")).not.toBeInTheDocument();
    });

    it("reflects pause/play changes coming from the player (e.g. noInteraction auto-pause)", () => {
        const { store } = setup();
        fireEvent.click(cardButton("Track A"));
        act(() => { store.dispatch(setPlayPauseStatus(false)); });
        expect(cardButton("Track A")).toHaveAccessibleName("播放 Track A");
        fireEvent.click(cardButton("Track A"));
        expect(store.getState().musicReducer.playingStatus).toBe(true);
    });

    it("a track selected elsewhere (e.g. player next/previous) is shown as current on its card", () => {
        const { store } = setup();
        act(() => {
            store.dispatch(setCurrentPlaying({ ...trackB, playbackQueue: queue }));
            store.dispatch(setPlayPauseStatus(true));
        });
        expect(cardButton("Track B")).toHaveAccessibleName("暫停 Track B");
        expect(cardButton("Track A")).toHaveAccessibleName("播放 Track A");
    });

    it("keyboard Enter and Space on a focused card toggle playback like a click", async () => {
        const user = userEvent.setup();
        const { status } = setup();
        cardButton("Track A").focus();
        await user.keyboard("{Enter}");
        expect(status().playingStatus).toBe(true);
        await user.keyboard(" ");
        expect(status().playingStatus).toBe(false);
    });

    it("touch tap (pointer type touch) plays the track like a mouse click", async () => {
        const user = userEvent.setup();
        const { status } = setup();
        await user.pointer({ keys: "[TouchA]", target: cardButton("Track B") });
        expect(status().playing?.id).toBe(12);
        expect(status().playingStatus).toBe(true);
    });

    it("a card without an audio URL cannot change playback at all, even with rapid clicks", () => {
        const actions = [];
        const store = configureStore({
            reducer: { musicReducer },
            middleware: getDefault => getDefault().concat(() => next => action => { actions.push(action); return next(action); })
        });
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        render(<Provider store={store}><MusicCard music={{ ...trackA, audioURL: "" }} /></Provider>);
        const button = cardButton("Track A");
        expect(button).toHaveAccessibleName("音檔暫時無法播放 Track A");
        expect(button).toBeDisabled();
        fireEvent.click(button);
        fireEvent.click(button);
        fireEvent.click(button);
        expect(actions).toHaveLength(0);
        expect(screen.getAllByText("音檔暫時無法播放").length).toBeGreaterThan(0);
        errorSpy.mockRestore();
    });

    it("renders a safe fallback for missing music data", () => {
        const store = configureStore({ reducer: { musicReducer } });
        render(<Provider store={store}><MusicCard /></Provider>);
        expect(screen.getByRole("button", { name: "音檔暫時無法播放 教材音檔" })).toBeDisabled();
    });

    it("opening and closing the lesson video does not touch audio playback", async () => {
        const { status, actions } = setup();
        fireEvent.click(cardButton("Track A"));
        const before = actions.length;
        fireEvent.click(screen.getByRole("button", { name: "看 Track A 的教學影片" }));
        const dialog = await screen.findByRole("dialog");
        fireEvent.click(within(dialog).getByRole("button", { name: "關閉影片" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(actions).toHaveLength(before);
        expect(status().playingStatus).toBe(true);
    });

    it("unmounting a card (leaving the list) does not change the shared playback state", () => {
        const { status, unmount } = setup();
        fireEvent.click(cardButton("Track A"));
        unmount();
        expect(status().playingStatus).toBe(true);
        expect(status().playing.id).toBe(11);
    });
});
