import {
    createSquareAvatarImage, deleteReward, getGamificationClasses, getGamificationSummary, getRewardAdminCatalog, getRewards,
    MAX_AVATAR_FILE_SIZE, prepareAvatarImage, recordGameResult, redeemReward, saveReward, selectStudentAvatarPreset,
    updateRewardRedemption, uploadGamificationImage
} from "./gamificationService";
import { callEdgeFunction } from "./edgeFunctionClient";

jest.mock("./edgeFunctionClient", () => ({ callEdgeFunction: jest.fn() }));
jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };
beforeEach(() => { jest.clearAllMocks(); callEdgeFunction.mockResolvedValue({ ok: 1 }); });

describe("summary de-duplication", () => {
    test("different users never share an in-flight summary", async () => {
        const a = deferred(), b = deferred();
        callEdgeFunction.mockReturnValueOnce(a.promise).mockReturnValueOnce(b.promise);
        const first = getGamificationSummary({ uid: "student-a" });
        const second = getGamificationSummary({ uid: "student-b" });
        expect(callEdgeFunction).toHaveBeenCalledTimes(2);
        a.resolve({ who: "a" }); b.resolve({ who: "b" });
        await expect(first).resolves.toEqual({ who: "a" });
        await expect(second).resolves.toEqual({ who: "b" });
    });

    test("a failed summary rejects every waiter and the next call retries", async () => {
        const failing = deferred();
        callEdgeFunction.mockReturnValueOnce(failing.promise).mockResolvedValueOnce({ fresh: true });
        const user = { uid: "student-c" };
        const one = getGamificationSummary(user), two = getGamificationSummary(user);
        failing.reject(new Error("offline"));
        await expect(one).rejects.toThrow("offline");
        await expect(two).rejects.toThrow("offline");
        await expect(getGamificationSummary(user)).resolves.toEqual({ fresh: true });
        expect(callEdgeFunction).toHaveBeenCalledTimes(2);
    });

    test("finished summary is not cached: a later call fetches again", async () => {
        const user = { uid: "student-d" };
        await getGamificationSummary(user);
        await getGamificationSummary(user);
        expect(callEdgeFunction).toHaveBeenCalledTimes(2);
    });

    test("no uid skips the de-dup map (the edge client then rejects signed-out calls)", async () => {
        await getGamificationSummary(null);
        await getGamificationSummary(null);
        expect(callEdgeFunction).toHaveBeenCalledTimes(2);
        expect(callEdgeFunction).toHaveBeenCalledWith("gamification", null, { action: "summary" });
    });
});

test.each([
    [u => selectStudentAvatarPreset(u, "/a.png"), { action: "select_avatar_preset", avatar_path: "/a.png" }],
    [u => getGamificationClasses(u), { action: "classes" }],
    [u => getRewards(u), { action: "rewards" }],
    [u => redeemReward(u, 4), { action: "redeem", reward_id: 4 }],
    [u => recordGameResult(u, { gameKey: "g", sessionKey: "s" }), { action: "game_result", game_key: "g", session_key: "s", won: false }],
    [u => getRewardAdminCatalog(u), { action: "admin_catalog" }],
    [u => saveReward(u, { name: "R" }), { action: "admin_save_reward", reward: { name: "R" } }],
    [u => deleteReward(u, 4), { action: "admin_delete_reward", reward_id: 4 }],
    [u => updateRewardRedemption(u, 9, "done"), { action: "admin_update_redemption", redemption_id: 9, status: "done", note: "" }]
])("action payload %#", async (call, expected) => {
    const user = { uid: "u" };
    await call(user);
    expect(callEdgeFunction).toHaveBeenCalledWith("gamification", user, expected);
});

describe("uploadGamificationImage", () => {
    const user = { uid: "u", getIdToken: jest.fn() };
    beforeEach(() => { user.getIdToken.mockResolvedValue("id-token"); global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ url: "x" }) }); });

    test("validates sign-in, file type and avatar size before uploading", async () => {
        await expect(uploadGamificationImage(null, "avatar", new File(["a"], "a.png"))).rejects.toThrow("請先登入");
        await expect(uploadGamificationImage(user, "avatar", { size: 1 })).rejects.toThrow("請選擇圖片檔案");
        const big = new File(["a"], "big.png", { type: "image/png" });
        Object.defineProperty(big, "size", { value: MAX_AVATAR_FILE_SIZE + 1 });
        await expect(uploadGamificationImage(user, "avatar", big)).rejects.toThrow("5MB");
        expect(fetch).not.toHaveBeenCalled();
    });

    test("multipart upload with the Firebase token and without a JSON content type", async () => {
        const file = new File(["a"], "a.png", { type: "image/png" });
        await expect(uploadGamificationImage(user, "reward", file)).resolves.toEqual({ url: "x" });
        const [url, request] = fetch.mock.calls[0];
        expect(url).toBe("https://project.supabase.co/functions/v1/gamification");
        expect(request.headers).toEqual({ Authorization: "Bearer id-token", apikey: "public-anon-key" });
        expect(request.body).toBeInstanceOf(FormData);
        expect(request.body.get("kind")).toBe("reward");
    });

    test("server errors keep status; malformed JSON falls back", async () => {
        const file = new File(["a"], "a.png", { type: "image/png" });
        fetch.mockResolvedValueOnce({ ok: false, status: 413, json: async () => ({ error: "檔案太大" }) });
        await expect(uploadGamificationImage(user, "reward", file)).rejects.toMatchObject({ message: "檔案太大", status: 413 });
        fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => { throw new SyntaxError("x"); } });
        await expect(uploadGamificationImage(user, "reward", file)).rejects.toMatchObject({ message: "圖片上傳失敗", status: 500 });
    });
});

describe("avatar source validation", () => {
    test("rejects non-files, unsupported types and oversized originals", async () => {
        await expect(prepareAvatarImage({})).rejects.toThrow("請選擇圖片檔案");
        await expect(prepareAvatarImage(new File(["a"], "a.gif", { type: "image/gif" }))).rejects.toThrow("只支援");
        const huge = new File(["a"], "a.jpg", { type: "image/jpeg" });
        Object.defineProperty(huge, "size", { value: 20 * 1024 * 1024 + 1 });
        await expect(prepareAvatarImage(huge)).rejects.toThrow("20MB");
        await expect(createSquareAvatarImage(new File(["a"], "a.bmp", { type: "image/bmp" }))).rejects.toThrow("只支援");
    });

    test("a small supported file is returned unchanged", async () => {
        const file = new File(["a"], "a.webp", { type: "image/webp" });
        await expect(prepareAvatarImage(file)).resolves.toBe(file);
    });
});
