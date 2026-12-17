import { act, renderHook } from "@testing-library/react";
import useTeamBossSound from "./useTeamBossSound";

// A small Web Audio stand-in that remembers every voice, so the tests can tell a voice that is
// still audible apart from one that was stopped early or never started.
function installFakeAudio({ resume = "resolve" } = {}) {
    const contexts = [];
    const param = () => ({ value: 0, setValueAtTime: jest.fn(), linearRampToValueAtTime: jest.fn(), exponentialRampToValueAtTime: jest.fn() });
    const node = extra => ({ connect: jest.fn(), disconnect: jest.fn(), gain: param(), ...extra });
    const deferred = [];
    class FakeAudioContext {
        constructor() {
            this.state = "suspended";
            this.currentTime = 0;
            this.sampleRate = 8000;
            this.destination = {};
            this.voices = [];
            contexts.push(this);
        }
        resume = jest.fn(() => {
            if (resume === "reject") return Promise.reject(Object.assign(new Error("The request is not allowed by the user agent"), { name: "NotAllowedError" }));
            if (resume === "defer") return new Promise(done => deferred.push(() => { this.state = "running"; done(); }));
            this.state = "running";
            return Promise.resolve();
        });
        close = jest.fn(() => { this.state = "closed"; return Promise.resolve(); });
        createGain() { return node(); }
        createDynamicsCompressor() { return node({ threshold: param(), knee: param(), ratio: param() }); }
        createBiquadFilter() { return node({ frequency: param(), Q: param(), type: "" }); }
        createBuffer(channels, length) { return { getChannelData: () => new Float32Array(length) }; }
        voice() {
            const voice = node({ type: "", frequency: param(), onended: null, killed: false });
            voice.start = jest.fn();
            // stop(time) schedules the natural end; stop() with no time is an immediate cut.
            voice.stop = jest.fn(time => { if (time === undefined) voice.killed = true; });
            voice.disconnect = jest.fn(() => { voice.killed = true; });
            this.voices.push(voice);
            return voice;
        }
        createOscillator() { return this.voice(); }
        createBufferSource() { return this.voice(); }
    }
    window.AudioContext = jest.fn(() => new FakeAudioContext());
    const audible = () => contexts.flatMap(context => context.state === "closed" ? [] : context.voices.filter(v => v.start.mock.calls.length && !v.killed));
    return { contexts, audible, releaseResume: () => deferred.splice(0).forEach(run => run()) };
}

const BOSS = "moon-book-dragon";
const attack = id => ({ id, member_key: "me", damage: 100 });
const useSound = props => useTeamBossSound(props.active, props.step, props.motion, "girl-mage", props.bossId ?? BOSS, "oak-wand");

describe("useTeamBossSound (round 2)", () => {
    let audio;
    beforeEach(() => {
        window.localStorage.clear();
        audio = installFakeAudio();
    });
    afterEach(() => {
        delete window.AudioContext;
        Object.defineProperty(document, "hidden", { configurable: true, value: false });
        jest.restoreAllMocks();
    });

    it("stays silent by default: no AudioContext is created and battle events play nothing", () => {
        const { rerender, result } = renderHook(useSound, { initialProps: { active: attack(1), step: 0, motion: true } });
        for (let step = 1; step < 6; step += 1) rerender({ active: attack(1), step, motion: true });
        expect(result.current.enabled).toBe(false);
        expect(window.AudioContext).not.toHaveBeenCalled();
        expect(audio.audible()).toHaveLength(0);
    });

    it("plays only after the button and the mute button cuts every voice at once", async () => {
        const { rerender, result } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        await act(async () => { await result.current.toggle(); });
        expect(result.current.enabled).toBe(true);
        rerender({ active: attack(1), step: 0, motion: true });
        expect(audio.audible().length).toBeGreaterThan(0);

        await act(async () => { await result.current.toggle(); });
        expect(result.current.enabled).toBe(false);
        expect(audio.audible()).toHaveLength(0);
        // Later beats of the same attack stay silent while muted.
        for (let step = 1; step < 6; step += 1) rerender({ active: attack(1), step, motion: true });
        expect(audio.audible()).toHaveLength(0);
    });

    it("stops the sound when the animation is stopped", async () => {
        const { rerender, result } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        await act(async () => { await result.current.toggle(); });
        rerender({ active: attack(1), step: 0, motion: true });
        expect(audio.audible().length).toBeGreaterThan(0);
        rerender({ active: attack(1), step: 1, motion: false });
        expect(audio.audible()).toHaveLength(0);
    });

    it("closes the audio context and silences everything when the battle leaves the screen", async () => {
        const { rerender, result, unmount } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        await act(async () => { await result.current.toggle(); });
        rerender({ active: attack(1), step: 0, motion: true });
        unmount();
        expect(audio.contexts[0].close).toHaveBeenCalled();
        expect(audio.audible()).toHaveLength(0);
    });

    it("does not switch sound on after leaving when the browser grants audio late", async () => {
        audio = installFakeAudio({ resume: "defer" });
        const { result, unmount } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        let pending;
        act(() => { pending = result.current.toggle(); });
        expect(result.current.pending).toBe(true);
        unmount();
        await act(async () => { audio.releaseResume(); await pending; });
        expect(audio.contexts[0].close).toHaveBeenCalled();
        expect(audio.audible()).toHaveLength(0);
    });

    it("a second tap while the browser is still deciding cancels the first one", async () => {
        audio = installFakeAudio({ resume: "defer" });
        const { rerender, result } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        let first;
        act(() => { first = result.current.toggle(); });
        await act(async () => { await result.current.toggle(); });
        await act(async () => { audio.releaseResume(); await first; });
        expect(result.current.enabled).toBe(false);
        expect(result.current.pending).toBe(false);
        rerender({ active: attack(1), step: 0, motion: true });
        expect(audio.audible()).toHaveLength(0);
    });

    it("swallows the iPhone autoplay refusal and keeps the battle usable", async () => {
        audio = installFakeAudio({ resume: "reject" });
        const { rerender, result } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        await act(async () => { await expect(result.current.toggle()).resolves.toBeUndefined(); });
        expect(result.current.enabled).toBe(false);
        expect(result.current.pending).toBe(false);
        expect(result.current.message).toMatch("瀏覽器未能啟用音效");
        expect(() => rerender({ active: attack(1), step: 0, motion: true })).not.toThrow();
        expect(audio.audible()).toHaveLength(0);
    });

    it("does not stack sounds: re-renders of the same beat play once and a new event cuts the old one", async () => {
        const { rerender, result } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        await act(async () => { await result.current.toggle(); });
        const first = attack(1);
        rerender({ active: first, step: 0, motion: true });
        const once = audio.contexts[0].voices.length;
        rerender({ active: first, step: 0, motion: true });
        rerender({ active: first, step: 0, motion: true });
        expect(audio.contexts[0].voices).toHaveLength(once);

        const old = audio.audible();
        for (let id = 2; id < 30; id += 1) rerender({ active: attack(id), step: 0, motion: true });
        expect(old.every(voice => voice.killed)).toBe(true);
        // Only the newest event's opening cue can still be sounding.
        expect(audio.audible().length).toBeLessThanOrEqual(once);
    });

    it("mutes when the tab goes to the background or the page is hidden", async () => {
        const { rerender, result } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        await act(async () => { await result.current.toggle(); });
        rerender({ active: attack(1), step: 0, motion: true });
        Object.defineProperty(document, "hidden", { configurable: true, value: true });
        act(() => { document.dispatchEvent(new Event("visibilitychange")); });
        expect(result.current.enabled).toBe(false);
        expect(audio.audible()).toHaveLength(0);

        Object.defineProperty(document, "hidden", { configurable: true, value: false });
        await act(async () => { await result.current.toggle(); });
        rerender({ active: attack(2), step: 0, motion: true });
        act(() => { window.dispatchEvent(new Event("pagehide")); });
        expect(result.current.enabled).toBe(false);
        expect(audio.audible()).toHaveLength(0);
    });

    it("volume 0 silences playing voices and a full or blocked localStorage does not break the slider", async () => {
        jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new DOMException("quota", "QuotaExceededError"); });
        const { rerender, result } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        await act(async () => { await result.current.toggle(); });
        rerender({ active: attack(1), step: 0, motion: true });
        act(() => { result.current.adjust(0); });
        expect(result.current.volume).toBe(0);
        expect(audio.audible()).toHaveLength(0);
        rerender({ active: attack(1), step: 1, motion: true });
        rerender({ active: attack(1), step: 2, motion: true });
        expect(audio.audible()).toHaveLength(0);
    });

    it("falls back to the default volume when the saved value is corrupt or storage is blocked", () => {
        window.localStorage.setItem("alanenglish-team-boss-sound-volume-v1", "loud");
        expect(renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } }).result.current.volume).toBe(35);
        window.localStorage.setItem("alanenglish-team-boss-sound-volume-v1", "70");
        expect(renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } }).result.current.volume).toBe(70);
        jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
        expect(renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } }).result.current.volume).toBe(35);
    });

    it("changing Boss throws away the old sound engine and starts muted again", async () => {
        const { rerender, result } = renderHook(useSound, { initialProps: { active: null, step: 0, motion: true } });
        await act(async () => { await result.current.toggle(); });
        rerender({ active: attack(1), step: 0, motion: true });
        rerender({ active: attack(1), step: 0, motion: true, bossId: "sunfire-lion" });
        expect(audio.contexts[0].close).toHaveBeenCalled();
        expect(result.current.enabled).toBe(false);
        expect(audio.audible()).toHaveLength(0);
    });
});
