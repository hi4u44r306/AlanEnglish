import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { NativeBattle } from "./TeamBossNativeBattle";

const snapshot = {
    mode: "class_raid", team_name: "E1 的森林冒險", team_version: 1, status: "active", max_hp: 2000, hp: 1800,
    encounter: { boss_id: "moon-book-dragon", presentation_version: 1, mechanics_profile: "book-dragon-phases-v1", source: "teacher_selected" },
    members: [{ member_key: "me", is_me: true, currently_active: true, alias: "我", character_id: "girl-mage", loadout: [{ slot: "weapon", asset_key: "oak-wand" }], sources: 1, damage: 100 }]
};
const history = [{ id: 1, member_key: "me", damage: 100, kind: "speaking_session" }, { id: 2, member_key: "me", damage: 100, kind: "speaking_session" }];
const state = extra => ({ snapshot, history, arrivals: [], busy: false, error: null, refresh: jest.fn(), ...extra });

describe("NativeBattle (round 2)", () => {
    let frames, OriginalImage;
    beforeEach(() => {
        jest.useFakeTimers();
        frames = new Map();
        let next = 1;
        jest.spyOn(window, "requestAnimationFrame").mockImplementation(callback => { const id = next++; frames.set(id, callback); return id; });
        jest.spyOn(window, "cancelAnimationFrame").mockImplementation(id => { frames.delete(id); });
        jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
        OriginalImage = window.Image;
        // Every sprite "loads" right away so the battle becomes ready and animates.
        window.Image = class { set src(value) { this._src = value; setTimeout(() => this.onload?.(), 0); } get src() { return this._src; } };
    });
    afterEach(() => {
        jest.useRealTimers();
        window.Image = OriginalImage;
        jest.restoreAllMocks();
    });
    const ready = () => act(async () => { jest.advanceTimersByTime(1); await Promise.resolve(); await Promise.resolve(); });

    it("a battle without data shows a working retry button", () => {
        const refresh = jest.fn();
        render(<NativeBattle state={state({ snapshot: null, busy: false, error: "網路不穩，請重新讀取。", refresh })} onWardrobe={jest.fn()} />);
        expect(screen.getByText("網路不穩，請重新讀取。")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "重新讀取戰場" }));
        expect(refresh).toHaveBeenCalledTimes(1);
    });

    it("an error after data loaded keeps the battle on screen with a retry", () => {
        const refresh = jest.fn();
        render(<NativeBattle state={state({ error: "讀取失敗。", refresh })} onWardrobe={jest.fn()} />);
        expect(screen.getByRole("alert")).toHaveTextContent("讀取失敗。 可以重新讀取");
        fireEvent.click(screen.getByRole("button", { name: "更新班級戰報" }));
        expect(refresh).toHaveBeenCalledTimes(1);
    });

    it("replay plays the recent reports and 停止動畫 ends it at once", async () => {
        render(<NativeBattle state={state()} onWardrobe={jest.fn()} />);
        await ready();
        expect(screen.getByRole("button", { name: "重播最近戰報" })).toBeEnabled();
        const battle = document.querySelector(".tb-native-battle");
        fireEvent.click(screen.getByRole("button", { name: "重播最近戰報" }));
        expect(battle).toHaveAttribute("data-active-event", "1");
        expect(screen.getByRole("button", { name: "重播最近戰報" })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "停止動畫" }));
        expect(battle).toHaveAttribute("data-active-event", "");
        expect(battle).toHaveAttribute("data-queued-events", "0");
        expect(battle).toHaveAttribute("data-motion", "false");
    });

    it("replay finishes by itself and frees the button again", async () => {
        render(<NativeBattle state={state()} onWardrobe={jest.fn()} />);
        await ready();
        expect(screen.getByRole("button", { name: "重播最近戰報" })).toBeEnabled();
        fireEvent.click(screen.getByRole("button", { name: "重播最近戰報" }));
        for (let tick = 0; tick < 40; tick += 1) act(() => { jest.advanceTimersByTime(180); });
        expect(document.querySelector(".tb-native-battle")).toHaveAttribute("data-active-event", "");
        expect(screen.getByRole("button", { name: "重播最近戰報" })).toBeEnabled();
    });

    it("leaving the page clears every interval and animation frame", async () => {
        const view = render(<NativeBattle state={state()} onWardrobe={jest.fn()} />);
        await ready();
        expect(screen.getByRole("button", { name: "重播最近戰報" })).toBeEnabled();
        fireEvent.click(screen.getByRole("button", { name: "重播最近戰報" }));
        act(() => { jest.advanceTimersByTime(200); });
        expect(frames.size).toBeGreaterThan(0);
        view.unmount();
        expect(frames.size).toBe(0);
        expect(jest.getTimerCount()).toBe(0);
    });

    it("hiding the tab stops the animation loop and the replay", async () => {
        render(<NativeBattle state={state()} onWardrobe={jest.fn()} />);
        await ready();
        expect(screen.getByRole("button", { name: "重播最近戰報" })).toBeEnabled();
        fireEvent.click(screen.getByRole("button", { name: "重播最近戰報" }));
        Object.defineProperty(document, "hidden", { configurable: true, value: true });
        act(() => { document.dispatchEvent(new Event("visibilitychange")); });
        // Frames already queued run once more and must not queue another.
        act(() => { [...frames.entries()].forEach(([id, run]) => { frames.delete(id); run(performance.now()); }); });
        expect(frames.size).toBe(0);
        expect(document.querySelector(".tb-native-battle")).toHaveAttribute("data-active-event", "");
        Object.defineProperty(document, "hidden", { configurable: true, value: false });
    });

    it("wardrobe and sound buttons respond", async () => {
        const onWardrobe = jest.fn();
        window.AudioContext = jest.fn(() => ({ state: "running", resume: jest.fn(() => Promise.resolve()), close: jest.fn(() => Promise.resolve()), currentTime: 0, destination: {}, createGain: () => ({ gain: { value: 0, setValueAtTime: jest.fn() }, connect: jest.fn(), disconnect: jest.fn() }), createDynamicsCompressor: () => ({ threshold: {}, knee: {}, ratio: {}, connect: jest.fn(), disconnect: jest.fn() }) }));
        render(<NativeBattle state={state()} onWardrobe={onWardrobe} />);
        fireEvent.click(screen.getByRole("button", { name: "調整我的裝備" }));
        expect(onWardrobe).toHaveBeenCalledTimes(1);
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "啟用音效" })); });
        expect(screen.getByRole("button", { name: "靜音音效" })).toHaveAttribute("aria-pressed", "true");
        fireEvent.change(screen.getByRole("slider", { name: "戰鬥音效音量" }), { target: { value: "60" } });
        expect(screen.getByText("60%")).toBeInTheDocument();
        delete window.AudioContext;
    });
});
