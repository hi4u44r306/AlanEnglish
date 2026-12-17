import { loadLocalProgress, recordLocalRound } from "./wordChallengeLocalProgress";
import { getWordIslandClassOverview, getWordIslandReportBootstrap } from "./wordIslandReportService";
import { WORD_BANK_VERSION, WORD_CHALLENGE_LEVELS, findWordByKey, meaningPeersOf, wordsForLevel } from "./wordChallengeBank";
import { WORD_CHALLENGE_MODES } from "../utils/wordChallengeAnswer";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://example.test", supabaseKey: "anon-key" }));

afterEach(() => {
    jest.restoreAllMocks();
    window.localStorage.clear();
    delete global.fetch;
});

describe("wordChallengeLocalProgress", () => {
    const key = `ae-word-challenge:${WORD_BANK_VERSION}:meaning`;

    test("missing, broken or wrongly shaped storage gives empty progress", () => {
        expect(loadLocalProgress(WORD_BANK_VERSION, "meaning")).toEqual({ best: {}, mastered: [], missed: [] });
        ["{bad", "null", "5", JSON.stringify({ best: null, mastered: "x", missed: {} })].forEach(raw => {
            window.localStorage.setItem(key, raw);
            expect(loadLocalProgress(WORD_BANK_VERSION, "meaning")).toEqual({ best: {}, mastered: [], missed: [] });
        });
    });

    test("storage that throws on read gives empty progress", () => {
        jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("SecurityError"); });
        expect(loadLocalProgress(WORD_BANK_VERSION, "meaning")).toEqual({ best: {}, mastered: [], missed: [] });
    });

    test("a round keeps the best score, moves words between mastered and missed, and hinted answers are not mastered", () => {
        recordLocalRound(WORD_BANK_VERSION, "meaning", 1, [{ key: "a", correct: false }, { key: "b", correct: true }]);
        const next = recordLocalRound(WORD_BANK_VERSION, "meaning", 1, [{ key: "a", correct: true }, { key: "c", correct: true, hinted: true }]);
        // 第二輪答對 2 題（含提示），最佳成績是 2。
        expect(next.best).toEqual({ 1: 2 });
        expect([...next.mastered].sort()).toEqual(["a", "b"]);
        expect(next.missed).toEqual([]);
        expect(loadLocalProgress(WORD_BANK_VERSION, "meaning")).toEqual(next);
        const worse = recordLocalRound(WORD_BANK_VERSION, "meaning", 1, []);
        expect(worse.best).toEqual({ 1: 2 });
    });

    test("quota exceeded on save does not throw; the round result is still returned", () => {
        jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw Object.assign(new Error("quota"), { name: "QuotaExceededError" }); });
        const result = recordLocalRound(WORD_BANK_VERSION, "meaning", 2, [{ key: "x", correct: true }]);
        expect(result.mastered).toEqual(["x"]);
        expect(result.best).toEqual({ 2: 1 });
    });

    test("lists are capped at 400 keys, keeping the newest", () => {
        const results = Array.from({ length: 450 }, (_, index) => ({ key: `k${index}`, correct: true }));
        const result = recordLocalRound(WORD_BANK_VERSION, "meaning", 0, results);
        expect(result.mastered).toHaveLength(400);
        expect(result.mastered[0]).toBe("k50");
        expect(result.best).toEqual({});
    });
});

describe("wordIslandReportService", () => {
    const teacher = { getIdToken: () => Promise.resolve("id-token") };

    test("refuses without a signed-in user and never calls the network", async () => {
        global.fetch = jest.fn();
        await expect(getWordIslandReportBootstrap(null)).rejects.toThrow("尚未登入");
        expect(global.fetch).not.toHaveBeenCalled();
    });

    test("sends only the action and class code with the Firebase token", async () => {
        global.fetch = jest.fn().mockResolvedValue({ ok: true, json: () => Promise.resolve({ class_code: "E1" }) });
        await expect(getWordIslandClassOverview(teacher, "E1")).resolves.toEqual({ class_code: "E1" });
        const [url, init] = global.fetch.mock.calls[0];
        expect(url).toBe("https://example.test/functions/v1/word-island-report");
        expect(init.headers.Authorization).toBe("Bearer id-token");
        expect(JSON.parse(init.body)).toEqual({ action: "class_overview", class_code: "E1" });
    });

    test("a server error message is passed through; a non-JSON error gets a plain message", async () => {
        global.fetch = jest.fn()
            .mockResolvedValueOnce({ ok: false, json: () => Promise.resolve({ error: "沒有這個班級的權限" }) })
            .mockResolvedValueOnce({ ok: false, json: () => Promise.reject(new SyntaxError("bad")) });
        await expect(getWordIslandClassOverview(teacher, "E3")).rejects.toThrow("沒有這個班級的權限");
        await expect(getWordIslandReportBootstrap(teacher)).rejects.toThrow("單字島進度暫時讀不到");
    });
});

describe("wordChallengeBank", () => {
    test("every grade has meaning-mode words; the first and last grades are reachable", () => {
        expect(WORD_CHALLENGE_LEVELS[0].grade).toBe("一");
        WORD_CHALLENGE_LEVELS.forEach(item => {
            const words = wordsForLevel(item.level, WORD_CHALLENGE_MODES.meaning);
            expect(words.length).toBeGreaterThan(0);
            expect(words.every(word => word.level === item.level && word.gloss)).toBe(true);
        });
        expect(wordsForLevel(0, WORD_CHALLENGE_MODES.meaning)).toEqual([]);
        expect(wordsForLevel(WORD_CHALLENGE_LEVELS.length + 1, WORD_CHALLENGE_MODES.meaning)).toEqual([]);
    });

    test("findWordByKey and meaningPeersOf handle unknown input", () => {
        const word = wordsForLevel(1, WORD_CHALLENGE_MODES.meaning)[0];
        expect(findWordByKey(word.key)).toBe(word);
        expect(findWordByKey("no-such-key")).toBeNull();
        expect(meaningPeersOf(null)).toEqual([]);
        expect(meaningPeersOf({ display: "x" })).toEqual([]);
        expect(meaningPeersOf(word)).not.toContain(word.display);
    });
});
