import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import * as service from "../../services/wordChallengeService";
import { getGamificationSummary } from "../../services/gamificationService";
import { WORD_CHALLENGE_LEVELS, wordsForLevel } from "../../services/wordChallengeBank";
import { WORD_CHALLENGE_MODES } from "../../utils/wordChallengeAnswer";
import { islandWordsOf } from "../../utils/wordIsland";
import WordIsland from "./WordIsland";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/gamificationService", () => ({ getGamificationSummary: jest.fn() }));
jest.mock("../../services/wordChallengeService", () => ({
    getWordIslandSummary: jest.fn(),
    startWordIslandTile: jest.fn(),
    answerWordChallenge: jest.fn()
}));

const KEY = "ae-word-island:v1";
const renderPage = (props = {}) => render(<MemoryRouter><WordIsland {...props} /></MemoryRouter>);
const level1 = islandWordsOf(wordsForLevel(1, WORD_CHALLENGE_MODES.meaning));
const tileButtons = () => [...document.querySelectorAll(".wi-tile")];
const input = () => screen.getByLabelText("輸入英文單字");
const sheet = () => screen.getByRole("dialog", { name: "佔領這一格" });
const type = value => fireEvent.change(input(), { target: { value } });
const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const user = { uid: "student-1" };
const serverTiles = (overrides = {}, prefix = "中文") => Array.from({ length: 16 }, (_, tile) => ({ tile, gloss: `${prefix}${tile}`, letters: 3, state: "open", review: false, ...(overrides[tile] || {}) }));
const serverSummary = (overrides, prefix) => ({
    mode: "server",
    islands: [
        { island: 0, unlocked: true, total: 16, claimed_count: Object.values(overrides || {}).filter(item => item.state === "claimed").length, tiles: serverTiles(overrides, prefix) },
        { island: 1, unlocked: false, total: 16, claimed_count: 0, tiles: serverTiles(Object.fromEntries(Array.from({ length: 16 }, (_, tile) => [tile, { state: "locked" }])), prefix) }
    ]
});
const started = { round_id: "r1", question: { gloss: "中文0", template: [{ kind: "letter", hint: "d" }, { kind: "letter", hint: "" }, { kind: "letter", hint: "" }] } };

let errorSpy;
beforeEach(() => {
    Object.values(service).filter(item => typeof item === "function").forEach(mock => mock.mockReset());
    getGamificationSummary.mockReset();
    getGamificationSummary.mockResolvedValue(null);
    useAuth.mockReturnValue({ role: null, firebaseUser: null });
    window.localStorage.clear();
    errorSpy = jest.spyOn(console, "error");
});
afterEach(() => {
    errorSpy.mockRestore();
    jest.restoreAllMocks();
});

describe("typing the answer", () => {
    test("Enter (form submit) sends the answer; capitals and surrounding spaces still count", async () => {
        renderPage();
        fireEvent.click(tileButtons()[0]);
        type(`  ${level1[0].display.toUpperCase()}  `);
        fireEvent.submit(sheet());
        expect(await screen.findByText(/這一格是你的|答對了/)).toBeInTheDocument();
    });

    test("full-width letters typed on a Chinese keyboard are accepted", async () => {
        renderPage();
        fireEvent.click(tileButtons()[0]);
        const fullWidth = level1[0].display.replace(/[A-Za-z]/g, char => String.fromCharCode(char.charCodeAt(0) + 0xfee0));
        type(fullWidth);
        fireEvent.submit(sheet());
        expect(await screen.findByText(/這一格是你的|答對了/)).toBeInTheDocument();
    });

    test("empty or whitespace-only answers cannot be sent and do not use up the one chance", () => {
        renderPage();
        fireEvent.click(tileButtons()[0]);
        expect(screen.getByRole("button", { name: "送出" })).toBeDisabled();
        type("    ");
        expect(screen.getByRole("button", { name: "送出" })).toBeDisabled();
        fireEvent.submit(sheet());
        expect(input()).toBeInTheDocument();
        expect(window.localStorage.getItem(KEY)).toBeNull();
        fireEvent.click(screen.getByRole("button", { name: "關閉" }));
        expect(tileButtons()[0]).toHaveClass("is-open");
    });

    test("regression: Enter while a Zhuyin/Pinyin word is still being composed does not submit", async () => {
        renderPage();
        fireEvent.click(tileButtons()[0]);
        fireEvent.compositionStart(input());
        type(level1[0].display);
        // Enter 用來確定選字：預設動作（送出表單）要被擋下。
        expect(fireEvent.keyDown(input(), { key: "Enter", code: "Enter" })).toBe(false);
        fireEvent.submit(sheet());
        expect(input()).toBeInTheDocument();
        expect(window.localStorage.getItem(KEY)).toBeNull();
        fireEvent.compositionEnd(input());
        // Safari：compositionend 之後才來的 Enter（keyCode 229）仍然是選字。
        expect(fireEvent.keyDown(input(), { key: "Enter", keyCode: 229 })).toBe(false);
        // 一般 Enter 不擋。
        expect(fireEvent.keyDown(input(), { key: "Enter", keyCode: 13 })).toBe(true);
        fireEvent.submit(sheet());
        expect(await screen.findByText(/這一格是你的|答對了/)).toBeInTheDocument();
    });

    test("regression: Android 鍵盤的 Enter（keyCode 229、沒有在選字）不會被擋", () => {
        renderPage();
        fireEvent.click(tileButtons()[0]);
        type(level1[0].display);
        expect(fireEvent.keyDown(input(), { key: "Enter", keyCode: 229 })).toBe(true);
    });
});

describe("local progress storage", () => {
    test.each([
        ["broken JSON", "{not json"],
        ["progress is a string", JSON.stringify({ progress: "abc" })],
        ["progress row is null", JSON.stringify({ progress: { [level1[0].key]: null } })],
        ["literal null", "null"]
    ])("%s does not crash; the island starts from zero", (_, raw) => {
        window.localStorage.setItem(KEY, raw);
        renderPage();
        expect(screen.getByText("已佔領 0 / 16")).toBeInTheDocument();
        expect(tileButtons()).toHaveLength(16);
    });

    test("a row with a null entry can still be answered", async () => {
        window.localStorage.setItem(KEY, JSON.stringify({ progress: { [level1[0].key]: null } }));
        renderPage();
        fireEvent.click(tileButtons()[0]);
        type(level1[0].display);
        fireEvent.submit(sheet());
        await screen.findByRole("button", { name: "回到島上" });
        fireEvent.click(screen.getByRole("button", { name: "回到島上" }));
        expect(screen.getByText("已佔領 1 / 16")).toBeInTheDocument();
    });

    test("storage that cannot be read or written (private mode / quota full) does not crash; the claim still shows", async () => {
        jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("SecurityError"); });
        jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw Object.assign(new Error("quota"), { name: "QuotaExceededError" }); });
        renderPage();
        fireEvent.click(tileButtons()[0]);
        type(level1[0].display);
        fireEvent.submit(sheet());
        await screen.findByRole("button", { name: "回到島上" });
        fireEvent.click(screen.getByRole("button", { name: "回到島上" }));
        expect(screen.getByText("已佔領 1 / 16")).toBeInTheDocument();
    });
});

describe("grades and island boundaries", () => {
    test("the last grade opens on its first island with zero progress", () => {
        renderPage();
        const last = WORD_CHALLENGE_LEVELS[WORD_CHALLENGE_LEVELS.length - 1];
        const chip = screen.getByRole("tab", { name: `${last.grade}年級` });
        fireEvent.click(chip);
        expect(chip).toHaveAttribute("aria-selected", "true");
        expect(screen.getByRole("tab", { name: "一年級" })).toHaveAttribute("aria-selected", "false");
        expect(screen.getByText("第 1 座島", { selector: "strong" })).toBeInTheDocument();
        expect(screen.getByText("已佔領 0 / 16")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "回上一座島" })).not.toBeInTheDocument();
    });

    test("a grade fully claimed lands on the last island with no next-island button", () => {
        const now = new Date().toISOString();
        window.localStorage.setItem(KEY, JSON.stringify({ progress: Object.fromEntries(level1.map(word => [word.key, { status: "mastered", firstMasteredAt: now }])) }));
        renderPage();
        const count = Math.ceil(level1.length / 16);
        expect(screen.getByText(`已拿下 ${count} / ${count} 座`)).toBeInTheDocument();
        expect(screen.getByText(`第 ${count} 座島`, { selector: "strong" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "前往下一座島" })).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "回上一座島" })).toBeInTheDocument();
    });
});

describe("server mode: loading, errors, double taps and leaving", () => {
    beforeEach(() => useAuth.mockReturnValue({ role: "student", firebaseUser: user }));

    test("shows loading, then falls back to this device when the server rejects", async () => {
        const pending = deferred();
        service.getWordIslandSummary.mockReturnValueOnce(pending.promise);
        renderPage({ variant: "app" });
        expect(screen.getByText("載入中…")).toBeInTheDocument();
        expect(tileButtons()).toHaveLength(0);
        await act(async () => { pending.reject(new Error("offline")); });
        expect(screen.getByText(/暫時連不上伺服器/)).toBeInTheDocument();
        expect(tileButtons()).toHaveLength(16);
    });

    test("when opening a tile fails, the board is reloaded from the server (retry)", async () => {
        service.getWordIslandSummary.mockResolvedValue(serverSummary());
        service.startWordIslandTile.mockRejectedValueOnce(new Error("這一格暫時打不開"));
        renderPage({ variant: "app" });
        await screen.findByText("已佔領 0 / 16");
        fireEvent.click(tileButtons()[0]);
        await waitFor(() => expect(service.getWordIslandSummary).toHaveBeenCalledTimes(2));
        expect(screen.queryByRole("dialog", { name: "佔領這一格" })).not.toBeInTheDocument();
        service.startWordIslandTile.mockResolvedValueOnce(started);
        fireEvent.click(tileButtons()[0]);
        expect(await screen.findByLabelText("輸入英文單字")).toBeInTheDocument();
    });

    test("double-tapping a tile while it is opening asks the server only once", async () => {
        service.getWordIslandSummary.mockResolvedValue(serverSummary());
        const pending = deferred();
        service.startWordIslandTile.mockReturnValueOnce(pending.promise);
        renderPage({ variant: "app" });
        await screen.findByText("已佔領 0 / 16");
        fireEvent.click(tileButtons()[0]);
        fireEvent.click(tileButtons()[0]);
        await act(async () => { pending.resolve(started); });
        expect(service.startWordIslandTile).toHaveBeenCalledTimes(1);
        expect(screen.getAllByRole("dialog", { name: "佔領這一格" })).toHaveLength(1);
    });

    test("double-tapping 送出 sends the answer once", async () => {
        service.getWordIslandSummary.mockResolvedValue(serverSummary());
        service.startWordIslandTile.mockResolvedValue(started);
        const pending = deferred();
        service.answerWordChallenge.mockReturnValueOnce(pending.promise);
        renderPage({ variant: "app" });
        await screen.findByText("已佔領 0 / 16");
        fireEvent.click(tileButtons()[0]);
        await screen.findByLabelText("輸入英文單字");
        type("dog");
        fireEvent.click(screen.getByRole("button", { name: "送出" }));
        fireEvent.submit(sheet());
        fireEvent.click(screen.getByRole("button", { name: "送出" }));
        await act(async () => { pending.resolve({ correct: true, expected: "dog", recently_seen: false }); });
        expect(service.answerWordChallenge).toHaveBeenCalledTimes(1);
        expect(screen.getByText(/這一格是你的/)).toBeInTheDocument();
    });

    test("regression: closing the sheet while the answer is still sending is ignored, so the board reloads only after it is recorded", async () => {
        service.getWordIslandSummary
            .mockResolvedValueOnce(serverSummary())
            .mockResolvedValueOnce(serverSummary({ 0: { state: "claimed", display: "dog" } }));
        service.startWordIslandTile.mockResolvedValue(started);
        const pending = deferred();
        service.answerWordChallenge.mockReturnValueOnce(pending.promise);
        renderPage({ variant: "app" });
        await screen.findByText("已佔領 0 / 16");
        fireEvent.click(tileButtons()[0]);
        await screen.findByLabelText("輸入英文單字");
        type("dog");
        fireEvent.submit(sheet());
        fireEvent.click(screen.getByRole("button", { name: "關閉" }));
        fireEvent.click(document.querySelector(".word-island__sheet-backdrop"));
        expect(sheet()).toBeInTheDocument();
        expect(service.getWordIslandSummary).toHaveBeenCalledTimes(1);
        await act(async () => { pending.resolve({ correct: true, expected: "dog", recently_seen: false }); });
        fireEvent.click(screen.getByRole("button", { name: "回到島上" }));
        expect(await screen.findByText("已佔領 1 / 16")).toBeInTheDocument();
        expect(service.getWordIslandSummary).toHaveBeenCalledTimes(2);
    });

    test("a server error while answering is shown and the sheet can then be closed", async () => {
        service.getWordIslandSummary.mockResolvedValue(serverSummary());
        service.startWordIslandTile.mockResolvedValue(started);
        service.answerWordChallenge.mockRejectedValueOnce(new Error("連線太久沒有回應"));
        renderPage({ variant: "app" });
        await screen.findByText("已佔領 0 / 16");
        fireEvent.click(tileButtons()[0]);
        await screen.findByLabelText("輸入英文單字");
        type("dog");
        fireEvent.submit(sheet());
        expect(await screen.findByRole("alert")).toHaveTextContent("連線太久沒有回應");
        fireEvent.click(screen.getByRole("button", { name: "知道了" }));
        expect(screen.queryByRole("dialog", { name: "佔領這一格" })).not.toBeInTheDocument();
    });

    test("switching grade while the first grade is still loading ignores the late answer", async () => {
        const first = deferred();
        service.getWordIslandSummary
            .mockReturnValueOnce(first.promise)
            .mockResolvedValueOnce(serverSummary({}, "二年級字"));
        renderPage({ variant: "app" });
        fireEvent.click(screen.getByRole("tab", { name: "二年級" }));
        await screen.findByText("二年級字0");
        await act(async () => { first.resolve(serverSummary({}, "一年級字")); });
        expect(screen.getByText("二年級字0")).toBeInTheDocument();
        expect(screen.queryByText("一年級字0")).not.toBeInTheDocument();
        expect(service.getWordIslandSummary).toHaveBeenLastCalledWith(user, 2);
    });

    test("leaving the page mid-request does not throw or log React errors", async () => {
        const pending = deferred();
        service.getWordIslandSummary.mockReturnValueOnce(pending.promise);
        const view = renderPage({ variant: "app" });
        view.unmount();
        await act(async () => { pending.resolve(serverSummary()); });
        expect(errorSpy).not.toHaveBeenCalled();
    });
});

describe("mobile keyboard (visualViewport)", () => {
    let listeners;
    let viewport;
    beforeEach(() => {
        listeners = {};
        viewport = {
            height: window.innerHeight,
            offsetTop: 0,
            addEventListener: jest.fn((name, fn) => { listeners[name] = fn; }),
            removeEventListener: jest.fn((name) => { delete listeners[name]; })
        };
        Object.defineProperty(window, "visualViewport", { configurable: true, value: viewport });
    });
    afterEach(() => { delete window.visualViewport; });

    test("when the keyboard opens the sheet moves above it; closing cleans up the listeners and CSS variables", () => {
        renderPage();
        fireEvent.click(tileButtons()[0]);
        const backdrop = document.querySelector(".word-island__sheet-backdrop");
        expect(backdrop).not.toHaveClass("is-keyboard");
        viewport.height = window.innerHeight - 300;
        act(() => { listeners.resize(); });
        expect(backdrop).toHaveClass("is-keyboard");
        expect(document.documentElement.style.getPropertyValue("--wi-vv-bottom")).toBe("300px");
        fireEvent.click(screen.getByRole("button", { name: "關閉" }));
        expect(listeners.resize).toBeUndefined();
        expect(document.documentElement.style.getPropertyValue("--wi-vv-bottom")).toBe("");
    });
});

describe("full-screen island buttons", () => {
    test("island dots: locked islands cannot be chosen, open ones switch the island", () => {
        const now = new Date().toISOString();
        window.localStorage.setItem(KEY, JSON.stringify({ progress: Object.fromEntries(level1.slice(0, 16).map(word => [word.key, { status: "mastered", firstMasteredAt: now }])) }));
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: "開始挑戰（全螢幕）" }));
        const region = screen.getByRole("region", { name: "單字島全螢幕挑戰" });
        expect(region).toHaveTextContent("第 2 座島");
        expect(within(region).getByRole("button", { name: "第 3 座島，尚未開放" })).toBeDisabled();
        fireEvent.click(within(region).getByRole("button", { name: "第 1 座島" }));
        expect(region).toHaveTextContent("第 1 座島");
        fireEvent.click(within(region).getByRole("button", { name: "前往第 2 座島" }));
        expect(region).toHaveTextContent("第 2 座島");
        fireEvent.click(screen.getByRole("button", { name: "回到單字島首頁" }));
        expect(screen.queryByRole("region", { name: "單字島全螢幕挑戰" })).not.toBeInTheDocument();
        expect(document.body.style.overflow).toBe("");
    });
});
