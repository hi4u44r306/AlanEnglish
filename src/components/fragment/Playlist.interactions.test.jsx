import React from "react";
import "@testing-library/jest-dom";
import { act, cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { Provider } from "react-redux";
import { configureStore } from "@reduxjs/toolkit";
import musicReducer from "../../reducers/musicReducer";
import { setPlayPauseStatus } from "../../actions/actions";
import { clearStudentPageCache } from "../../services/studentPageCache";
import Playlist from "./Playlist";
import { getAccessibleBook } from "../../services/contentAccessService";
import { getBookPlaybackProgress } from "../../services/listeningService";

// Uses the real MusicCard so clicks go through the same redux actions as the live page.
jest.mock("./LessonVideoDialog", () => function LessonVideo() { return <div role="dialog" />; });
jest.mock("../../services/assignmentService", () => ({ getStudentAssignments: jest.fn().mockResolvedValue({ assignments: [] }) }));
jest.mock("../../services/contentAccessService", () => ({ getAccessibleBook: jest.fn() }));
jest.mock("../../services/listeningService", () => ({ getBookPlaybackProgress: jest.fn() }));
const mockUser = { uid: "interaction-user" };
let mockRole = "student";
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => ({ firebaseUser: mockUser, role: mockRole }) }));

const book = (tracks = [1, 2, 3]) => ({
    book: { id: 1, name: "Workbook 1" },
    tracks: tracks.map(id => ({ id, book_id: 1, title: `Track ${id}`, music_name: `Track ${id}`, page: `P.${id}`, audio_url: `signed-${id}` }))
});

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((ok, fail) => { resolve = ok; reject = fail; });
    return { promise, resolve, reject };
};

const mount = (search = "", preloaded = {}) => {
    const store = configureStore({
        reducer: { musicReducer },
        preloadedState: { musicReducer: { ...musicReducer(undefined, { type: "@@init" }), ...preloaded } },
        middleware: getDefault => getDefault({ serializableCheck: false, immutableCheck: false })
    });
    const view = render(<Provider store={store}><MemoryRouter initialEntries={[`/student/books/W1${search}`]}><Routes><Route path="/student/books/:playlistId" element={<Playlist />} /></Routes></MemoryRouter></Provider>);
    return { store, ...view };
};

const playButton = name => screen.getByRole("button", { name: new RegExp(`^(播放|暫停|音檔暫時無法播放) ${name}$`) });

beforeEach(() => {
    clearStudentPageCache();
    sessionStorage.clear();
    localStorage.clear();
    mockRole = "student";
    getAccessibleBook.mockReset().mockResolvedValue(book());
    getBookPlaybackProgress.mockReset().mockResolvedValue({ progress: [] });
});

it("shows a loading state while the book is still loading, then the tracks", async () => {
    const pending = deferred();
    getAccessibleBook.mockReturnValue(pending.promise);
    mount();
    expect(screen.getByText("音檔載入中...")).toBeInTheDocument();
    await act(async () => { pending.resolve(book([1])); });
    expect(await screen.findByRole("button", { name: "播放 Track 1" })).toBeInTheDocument();
    expect(screen.queryByText("音檔載入中...")).not.toBeInTheDocument();
});

it("shows the service error message when the book cannot be loaded", async () => {
    getAccessibleBook.mockRejectedValue(new Error("沒有這本教材的權限"));
    mount();
    expect(await screen.findByText("讀取失敗")).toBeInTheDocument();
    expect(screen.getByText("沒有這本教材的權限")).toBeInTheDocument();
});

it("shows an empty state when the book has no tracks", async () => {
    getAccessibleBook.mockResolvedValue({ book: { id: 1, name: "Workbook 1" }, tracks: [] });
    mount();
    expect(await screen.findByText("目前沒有音檔")).toBeInTheDocument();
});

it("handles a malformed response with no tracks array", async () => {
    getAccessibleBook.mockResolvedValue({ book: { id: 1, name: "Workbook 1" } });
    mount();
    expect(await screen.findByText("目前沒有音檔")).toBeInTheDocument();
});

it("clicking tracks selects them with the whole visible list as the queue and switches cleanly", async () => {
    const { store } = mount();
    fireEvent.click(await screen.findByRole("button", { name: "播放 Track 2" }));
    let state = store.getState().musicReducer;
    expect(state.playing).toMatchObject({ id: 2, audioURL: "signed-2" });
    expect(state.playing.playbackQueue.map(track => track.id)).toEqual([1, 2, 3]);
    expect(state.playingStatus).toBe(true);
    fireEvent.click(playButton("Track 3"));
    state = store.getState().musicReducer;
    expect(state.playing.id).toBe(3);
    expect(state.playingStatus).toBe(true);
    expect(playButton("Track 2")).toHaveAccessibleName("播放 Track 2");
    fireEvent.click(playButton("Track 3"));
    expect(store.getState().musicReducer.playingStatus).toBe(false);
});

it("a track without a playable URL is disabled while the others still work", async () => {
    const data = book([1, 2]);
    data.tracks[0].audio_url = null;
    getAccessibleBook.mockResolvedValue(data);
    const { store } = mount();
    const broken = await screen.findByRole("button", { name: "音檔暫時無法播放 Track 1" });
    expect(broken).toBeDisabled();
    fireEvent.click(broken);
    expect(store.getState().musicReducer.playing).toBeNull();
    fireEvent.click(playButton("Track 2"));
    expect(store.getState().musicReducer.playing.id).toBe(2);
});

it("progress service failure still lets the student play, and says the record is unknown rather than zero", async () => {
    getBookPlaybackProgress.mockRejectedValue(new Error("network"));
    const { store } = mount();
    expect(await screen.findByText("暫時讀不到聆聽紀錄，你仍可播放音檔；這不代表沒有練習過。")).toBeInTheDocument();
    expect(screen.getAllByText("紀錄未載入").length).toBe(3);
    fireEvent.click(playButton("Track 1"));
    expect(store.getState().musicReducer.playingStatus).toBe(true);
});

it("speaking preparation pauses leftover audio on entry, and pauses again when leaving mid-play", async () => {
    const { store } = mount("?speaking=7&mode=easy&tracks=2", { playing: { id: 99 }, playingStatus: true });
    expect(store.getState().musicReducer.playingStatus).toBe(false);
    fireEvent.click(await screen.findByRole("button", { name: "播放 Track 2" }));
    expect(store.getState().musicReducer.playing.playbackQueue.map(track => track.id)).toEqual([2]);
    expect(store.getState().musicReducer.playingStatus).toBe(true);
    cleanup();
    expect(store.getState().musicReducer.playingStatus).toBe(false);
});

it("normal book list does not pause audio on entry or when leaving", async () => {
    const { store, unmount } = mount("", { playing: { id: 99 }, playingStatus: true });
    await screen.findByRole("button", { name: "播放 Track 1" });
    expect(store.getState().musicReducer.playingStatus).toBe(true);
    unmount();
    expect(store.getState().musicReducer.playingStatus).toBe(true);
});

it("leaving the page while the book is still loading does not crash or log errors when it resolves later", async () => {
    const pending = deferred();
    getAccessibleBook.mockReturnValue(pending.promise);
    const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
    const { unmount } = mount();
    unmount();
    await act(async () => { pending.resolve(book()); });
    expect(errorSpy).not.toHaveBeenCalled();
    errorSpy.mockRestore();
});

it("teacher preview can play tracks without reading student progress", async () => {
    mockRole = "teacher";
    const { store } = mount();
    fireEvent.click(await screen.findByRole("button", { name: "播放 Track 1" }));
    expect(getBookPlaybackProgress).not.toHaveBeenCalled();
    expect(store.getState().musicReducer.playingStatus).toBe(true);
});

it("a player-side pause (e.g. tab hidden / noInteraction) is reflected on the card", async () => {
    const { store } = mount();
    fireEvent.click(await screen.findByRole("button", { name: "播放 Track 1" }));
    act(() => { store.dispatch(setPlayPauseStatus(false)); });
    expect(playButton("Track 1")).toHaveAccessibleName("播放 Track 1");
    expect(screen.getByText("已暫停，可繼續聽")).toBeInTheDocument();
});
