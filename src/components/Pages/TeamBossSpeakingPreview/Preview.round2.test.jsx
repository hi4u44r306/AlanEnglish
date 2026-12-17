import React from "react";
import { act, fireEvent, render, screen, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import Preview from "./Preview";
import { retainLocalSpeakingRecognizer } from "../../../services/localSpeakingRecognizer";
import { convertAudioBlobToWav } from "../../../utils/audioWav";

jest.mock("../../../auth/AuthContext", () => ({ useAuth: () => ({ firebaseUser: null }) }));
jest.mock("../../../services/localSpeakingRecognizer", () => ({ retainLocalSpeakingRecognizer: jest.fn() }));
jest.mock("../../../services/speakingChallengeService", () => ({ getSpeakingChallengeSet: jest.fn() }));
jest.mock("../../../services/contentAccessService", () => ({ getAccessibleBook: jest.fn() }));
jest.mock("../../../utils/audioWav", () => ({ convertAudioBlobToWav: jest.fn() }));

// Web Audio stand-in: a voice is audible while it has started, has not been cut and its context is open.
function installFakeAudio() {
    const contexts = [];
    const param = () => ({ value: 0, setValueAtTime: jest.fn(), linearRampToValueAtTime: jest.fn(), exponentialRampToValueAtTime: jest.fn() });
    const node = extra => ({ connect: jest.fn(), disconnect: jest.fn(), gain: param(), ...extra });
    class FakeAudioContext {
        constructor() { this.state = "running"; this.currentTime = 0; this.sampleRate = 8000; this.destination = {}; this.voices = []; contexts.push(this); }
        resume = jest.fn(() => { if (this.state !== "closed") this.state = "running"; return Promise.resolve(); });
        suspend = jest.fn(() => { if (this.state !== "closed") this.state = "suspended"; return Promise.resolve(); });
        close = jest.fn(() => { this.state = "closed"; return Promise.resolve(); });
        createGain() { return node(); }
        createDynamicsCompressor() { return node({ threshold: param(), knee: param(), ratio: param() }); }
        createBiquadFilter() { return node({ frequency: param(), Q: param(), type: "" }); }
        createBuffer(channels, length) { return { getChannelData: () => new Float32Array(length) }; }
        voice() {
            const voice = node({ type: "", frequency: param(), onended: null, killed: false });
            voice.start = jest.fn();
            voice.stop = jest.fn(time => { if (time === undefined) voice.killed = true; });
            this.voices.push(voice);
            return voice;
        }
        createOscillator() { return this.voice(); }
        createBufferSource() { return this.voice(); }
    }
    window.AudioContext = jest.fn(() => new FakeAudioContext());
    const audible = () => contexts.flatMap(c => c.state === "running" ? c.voices.filter(v => v.start.mock.calls.length && !v.killed) : []);
    return { contexts, audible };
}

const setHidden = value => Object.defineProperty(document, "hidden", { configurable: true, value });
const feedback = () => document.querySelector(".sr-feedback");
const flush = () => act(async () => { await Promise.resolve(); await Promise.resolve(); await Promise.resolve(); });

describe("Boss speaking preview page (round 2)", () => {
    let audio, recognizer, release, originalMediaDevices;
    beforeEach(() => {
        audio = installFakeAudio();
        // The warm-up never settles by default so it cannot update the page after a synchronous test ends.
        recognizer = { ready: false, prepare: jest.fn(() => new Promise(() => {})), transcribe: jest.fn(() => Promise.resolve({ recognizedText: "" })) };
        release = jest.fn();
        retainLocalSpeakingRecognizer.mockReturnValue({ recognizer, release });
        convertAudioBlobToWav.mockResolvedValue(new Blob(["wav"]));
        jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockReturnValue(null);
        window.speechSynthesis = { cancel: jest.fn(), speak: jest.fn(), getVoices: jest.fn(() => []) };
        URL.createObjectURL = jest.fn(() => "blob:mine");
        URL.revokeObjectURL = jest.fn();
        originalMediaDevices = navigator.mediaDevices;
    });
    afterEach(() => {
        delete window.AudioContext;
        delete window.speechSynthesis;
        delete window.MediaRecorder;
        Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: originalMediaDevices });
        setHidden(false);
        jest.restoreAllMocks();
    });

    describe("battle sound", () => {
        const playAHit = () => {
            fireEvent.pointerDown(window);
            fireEvent.click(screen.getByRole("button", { name: /模擬：念對了/ }));
        };

        it("plays synthesized cues after the first tap", () => {
            render(<Preview />);
            playAHit();
            expect(audio.audible().length).toBeGreaterThan(0);
        });

        it("regression: muting cuts the sounds already scheduled (victory fanfare does not keep playing)", () => {
            render(<Preview />);
            fireEvent.pointerDown(window);
            fireEvent.click(screen.getByRole("button", { name: /模擬：全班一起念到打倒 Boss/ }));
            expect(audio.audible().length).toBeGreaterThan(0);
            fireEvent.click(screen.getByRole("button", { name: "關閉音效" }));
            expect(audio.audible()).toHaveLength(0);
            expect(screen.getByRole("button", { name: "開啟音效" })).toHaveAttribute("aria-pressed", "false");
        });

        it("stays silent while muted, even after more taps and hits", () => {
            render(<Preview />);
            fireEvent.click(screen.getByRole("button", { name: "關閉音效" }));
            playAHit();
            playAHit();
            expect(audio.audible()).toHaveLength(0);
            fireEvent.click(screen.getByRole("button", { name: "開啟音效" }));
            playAHit();
            expect(audio.audible().length).toBeGreaterThan(0);
        });

        it("regression: switching to another app silences sounds already scheduled", () => {
            render(<Preview />);
            playAHit();
            expect(audio.audible().length).toBeGreaterThan(0);
            setHidden(true);
            act(() => { document.dispatchEvent(new Event("visibilitychange")); });
            expect(audio.audible()).toHaveLength(0);
        });

        it("leaving the page closes the audio context", () => {
            const view = render(<Preview />);
            playAHit();
            view.unmount();
            expect(audio.contexts.every(c => c.close.mock.calls.length > 0)).toBe(true);
            expect(audio.audible()).toHaveLength(0);
            expect(release).toHaveBeenCalled();
        });

        it("rapid taps reuse one audio context instead of opening a new one each time", () => {
            render(<Preview />);
            for (let i = 0; i < 10; i += 1) fireEvent.pointerDown(window);
            expect(audio.contexts.filter(c => c.state !== "closed")).toHaveLength(1);
        });

        it("a browser without Web Audio still lets the battle run", () => {
            delete window.AudioContext;
            render(<Preview />);
            expect(() => playAHit()).not.toThrow();
            expect(feedback().textContent).not.toBe("");
        });
    });

    describe("every button does something", () => {
        it("top bar: effects, preview tools and leave", () => {
            const back = jest.spyOn(window.history, "back").mockImplementation(() => {});
            window.history.replaceState({ idx: 1 }, "");
            render(<Preview />);
            const main = document.querySelector(".sr-preview");
            fireEvent.click(screen.getByRole("button", { name: "關閉特效" }));
            expect(main).toHaveAttribute("data-fx", "off");
            fireEvent.click(screen.getByRole("button", { name: "開啟特效" }));
            expect(main).toHaveAttribute("data-fx", "on");

            expect(screen.queryByText("預覽版")).not.toBeInTheDocument();
            fireEvent.click(screen.getByRole("button", { name: "預覽工具" }));
            expect(screen.getByText("預覽版")).toBeInTheDocument();

            fireEvent.click(screen.getByRole("button", { name: "← 離開" }));
            expect(back).toHaveBeenCalledTimes(1);
            window.history.replaceState(null, "");
        });

        it("simulated outcomes, skip, review and finish all change the battle", () => {
            render(<Preview />);
            const before = feedback().textContent;
            fireEvent.click(screen.getByRole("button", { name: /模擬：未達 70 分/ }));
            expect(feedback().textContent).not.toBe(before);

            const sentence = screen.getByTestId("sentence").textContent;
            fireEvent.click(screen.getByRole("button", { name: /模擬：網路或評分失敗/ }));
            expect(screen.getByTestId("sentence").textContent).toBe(sentence);

            fireEvent.click(screen.getByRole("button", { name: "先跳過" }));
            expect(screen.getByText(/待補練 1 句/)).toBeInTheDocument();
            expect(screen.getByTestId("sentence").textContent).not.toBe(sentence);

            fireEvent.click(screen.getByRole("button", { name: "補練這句" }));
            expect(screen.getByText("補練時間")).toBeInTheDocument();
            expect(screen.getByTestId("sentence").textContent).toBe(sentence);
            fireEvent.click(screen.getByRole("button", { name: "返回目前題號" }));
            expect(screen.getByText("輪到你朗讀")).toBeInTheDocument();

            const hp = screen.getByRole("progressbar", { name: "Boss 生命" }).getAttribute("aria-valuenow");
            fireEvent.click(screen.getByRole("button", { name: /模擬：念對了/ }));
            expect(screen.getByRole("progressbar", { name: "Boss 生命" }).getAttribute("aria-valuenow")).not.toBe(hp);

            fireEvent.click(screen.getByRole("button", { name: /模擬：全班一起念到打倒 Boss/ }));
            expect(screen.getByRole("region", { name: "勝利結算" })).toBeInTheDocument();
            expect(screen.getByRole("button", { name: /模擬：全班一起念到打倒 Boss/ })).toBeDisabled();
        });

        it("classmate buttons open a profile card that can be closed", () => {
            render(<Preview />);
            fireEvent.click(screen.getByRole("button", { name: "查看 月光法師 的資料" }));
            const card = screen.getByLabelText("冒險者資料");
            expect(within(card).getByRole("heading", { name: "月光法師" })).toBeInTheDocument();
            fireEvent.click(within(card).getByRole("button", { name: "關閉角色資料" }));
            expect(screen.queryByLabelText("冒險者資料")).not.toBeInTheDocument();
        });

        it("battle controls: refresh, wardrobe, stop/start animation, sound toggle", async () => {
            render(<Preview />);
            fireEvent.click(screen.getByRole("button", { name: "更新班級戰報" }));
            expect(feedback()).toHaveTextContent("概念版戰況保留在本頁");
            fireEvent.click(screen.getByRole("button", { name: "調整我的裝備" }));
            expect(feedback()).toHaveTextContent("這版專注朗讀流程");
            fireEvent.click(screen.getByRole("button", { name: "停止動畫" }));
            fireEvent.click(screen.getByRole("button", { name: "啟用動畫" }));
            expect(screen.getByRole("button", { name: "停止動畫" })).toBeInTheDocument();
            await act(async () => { fireEvent.click(screen.getByRole("button", { name: "啟用音效" })); });
            expect(screen.getByRole("button", { name: "靜音音效" })).toHaveAttribute("aria-pressed", "true");
            fireEvent.click(screen.getByRole("button", { name: "靜音音效" }));
            expect(screen.getByRole("button", { name: "啟用音效" })).toHaveAttribute("aria-pressed", "false");
        });

        it("teacher view: reorder, remove, add, preview, go back and publish", () => {
            render(<Preview />);
            fireEvent.click(screen.getByRole("button", { name: "預覽工具" }));
            fireEvent.click(screen.getByRole("button", { name: "老師設定" }));
            const list = () => [...document.querySelectorAll(".sr-order li")].map(li => li.textContent);
            const first = list();
            fireEvent.click(screen.getByRole("button", { name: "將第 1 句下移" }));
            expect(list()[1]).toBe(first[0]);
            fireEvent.click(screen.getByRole("button", { name: "將第 2 句上移" }));
            expect(list()).toEqual(first);
            fireEvent.click(screen.getByRole("button", { name: "移除第 1 句" }));
            expect(list()).toHaveLength(first.length - 1);
            fireEvent.click(document.querySelector(".sr-source-list button"));
            expect(list()).toHaveLength(first.length);

            fireEvent.click(screen.getByRole("button", { name: "預覽發布內容" }));
            fireEvent.click(screen.getByRole("button", { name: "返回修改" }));
            expect(screen.queryByRole("region", { name: "示範發布確認" })).not.toBeInTheDocument();
            fireEvent.click(screen.getByRole("button", { name: "預覽發布內容" }));
            fireEvent.click(screen.getByRole("button", { name: "建立新的示範場" }));
            expect(feedback()).toHaveTextContent("新的示範場已準備好");
        });

        it("map and settings mock-ups react to every button", () => {
            render(<Preview />);
            fireEvent.click(screen.getByRole("button", { name: "預覽工具" }));
            fireEvent.click(screen.getByRole("button", { name: "地圖角色" }));
            fireEvent.click(screen.getByRole("button", { name: /進入關卡/ }));
            fireEvent.click(screen.getByRole("button", { name: "先返回地圖" }));
            fireEvent.click(screen.getByRole("button", { name: /進入關卡/ }));
            fireEvent.click(screen.getByRole("button", { name: "模擬：破關並回到地圖" }));
            expect(screen.getByRole("button", { name: "P24 進入關卡" })).toBeEnabled();
            fireEvent.click(screen.getByRole("button", { name: "從第 1 關重新示範" }));
            expect(screen.getByRole("button", { name: "P13 進入關卡" })).toBeEnabled();

            fireEvent.click(screen.getByRole("button", { name: "我的設定" }));
            fireEvent.click(screen.getByRole("button", { name: "頭貼 🐼" }));
            expect(screen.getByRole("button", { name: "頭貼 🐼" })).toHaveAttribute("aria-pressed", "true");
            const heroes = document.querySelectorAll(".sr-hero-grid button");
            fireEvent.click(heroes[heroes.length - 1]);
            expect(heroes[heroes.length - 1]).toHaveAttribute("aria-pressed", "true");

            fireEvent.click(screen.getByRole("button", { name: "學生戰場" }));
            expect(screen.getByLabelText("Boss朗讀句子")).toBeInTheDocument();
        });

        it("listen explains when the device has no English voice", () => {
            render(<Preview />);
            fireEvent.click(screen.getByRole("button", { name: /聽這句示範/ }));
            expect(screen.getByText(/沒有本機英文語音/)).toBeInTheDocument();
        });

        it("record → stop → score attacks the Boss, and the microphone is released", async () => {
            const track = { stop: jest.fn() };
            Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: jest.fn(() => Promise.resolve({ getTracks: () => [track] })) } });
            window.MediaRecorder = class {
                constructor() { this.state = "inactive"; this.mimeType = "audio/webm"; }
                start() { this.state = "recording"; }
                stop() { this.state = "inactive"; Promise.resolve().then(() => { this.ondataavailable?.({ data: new Blob(["v"]) }); this.onstop?.(); }); }
            };
            recognizer.prepare.mockResolvedValue();
            render(<Preview />);
            const sentence = screen.getByTestId("sentence").textContent;
            recognizer.transcribe.mockResolvedValue({ recognizedText: sentence });
            await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始錄音" })); });
            fireEvent.click(screen.getByRole("button", { name: "停止錄音" }));
            await flush();
            expect(track.stop).toHaveBeenCalled();
            const hp = screen.getByRole("progressbar", { name: "Boss 生命" }).getAttribute("aria-valuenow");
            await act(async () => { fireEvent.click(screen.getByRole("button", { name: "送出評分" })); });
            await flush();
            expect(screen.getByText(/過關！/)).toBeInTheDocument();
            expect(screen.getByRole("progressbar", { name: "Boss 生命" }).getAttribute("aria-valuenow")).not.toBe(hp);
        });

        it("cancel during the microphone prompt returns to the record button", async () => {
            let grant;
            const track = { stop: jest.fn() };
            Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: jest.fn(() => new Promise(resolve => { grant = resolve; })) } });
            window.MediaRecorder = function MediaRecorder() {};
            render(<Preview />);
            fireEvent.click(screen.getByRole("button", { name: "開始錄音" }));
            fireEvent.click(screen.getByRole("button", { name: "取消麥克風請求" }));
            expect(screen.getByRole("button", { name: "開始錄音" })).toBeEnabled();
            await act(async () => { grant({ getTracks: () => [track] }); });
            expect(track.stop).toHaveBeenCalled();
        });

        it("a scoring failure explains itself and costs nothing", async () => {
            Object.defineProperty(navigator, "mediaDevices", { configurable: true, value: { getUserMedia: jest.fn(() => Promise.resolve({ getTracks: () => [{ stop: jest.fn() }] })) } });
            window.MediaRecorder = class {
                constructor() { this.state = "inactive"; this.mimeType = "audio/webm"; }
                start() { this.state = "recording"; }
                stop() { this.state = "inactive"; Promise.resolve().then(() => { this.ondataavailable?.({ data: new Blob(["v"]) }); this.onstop?.(); }); }
            };
            recognizer.prepare.mockResolvedValue();
            recognizer.transcribe.mockRejectedValue(new Error("辨識引擎沒有回應。"));
            render(<Preview />);
            await act(async () => { fireEvent.click(screen.getByRole("button", { name: "開始錄音" })); });
            fireEvent.click(screen.getByRole("button", { name: "停止錄音" }));
            await flush();
            await act(async () => { fireEvent.click(screen.getByRole("button", { name: "送出評分" })); });
            await flush();
            expect(feedback()).toHaveTextContent("辨識引擎沒有回應。 這不算跳過，也不扣愛心。");
            expect(screen.getByRole("button", { name: "送出評分" })).toBeEnabled();
        });
    });
});
