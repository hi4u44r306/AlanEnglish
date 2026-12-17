import {
    generateAiMaterial, getAiCostDashboard, getAiMaterialHistory, getAiMaterialUsage, markAiMaterialReviewed,
    submitAiMaterialAttempt, updateAiCostBudget, updateAiMaterialFavorite
} from "./aiMaterialService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const body = () => JSON.parse(fetch.mock.calls[0][1].body);
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ success: true })));
    user = { uid: "fixture-student", role: "teacher", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

test("posts to generate-ai-material with the Firebase token and anon key", async () => {
    await getAiMaterialUsage(user);
    const [url, request] = fetch.mock.calls[0];
    expect(url).toBe("https://project.supabase.co/functions/v1/generate-ai-material");
    expect(request.method).toBe("POST");
    expect(request.headers).toEqual({ "Content-Type": "application/json", Authorization: "Bearer id-token", apikey: "public-anon-key" });
    expect(body()).toEqual({ action: "status" });
});

test.each([
    [() => getAiMaterialHistory(user), { action: "history" }],
    [() => generateAiMaterial(user, { topic: "animals", level: 2 }), { action: "generate", topic: "animals", level: 2 }],
    [() => updateAiMaterialFavorite(user, "m-1", true), { action: "favorite", material_id: "m-1", is_favorite: true }],
    [() => markAiMaterialReviewed(user, "m-1"), { action: "mark_reviewed", material_id: "m-1" }],
    [() => submitAiMaterialAttempt(user, "m-1", [0, 2]), { action: "submit_attempt", material_id: "m-1", answers: [0, 2] }],
    [() => getAiCostDashboard(user, "2026-12"), { action: "cost_dashboard", month: "2026-12" }],
    [() => updateAiCostBudget(user, { monthly_limit: 100 }), { action: "update_cost_budget", monthly_limit: 100 }]
])("payload %#", async (call, expected) => {
    await call();
    expect(body()).toEqual(expected);
    expect(body()).not.toHaveProperty("role");
});

test("requires a signed-in user and never calls fetch otherwise", async () => {
    await expect(generateAiMaterial(null, {})).rejects.toThrow("請先登入 Alan English");
    expect(fetch).not.toHaveBeenCalled();
});

test("quota error exposes status and usage for the UI", async () => {
    fetch.mockResolvedValueOnce(reply(false, 429, async () => ({ error: "今天已達上限", usage: { used: 2, limit: 2 } })));
    await expect(generateAiMaterial(user, {})).rejects.toMatchObject({ message: "今天已達上限", status: 429, usage: { used: 2, limit: 2 } });
});

test("malformed error body falls back to a readable message with null usage", async () => {
    fetch.mockResolvedValueOnce(reply(false, 502, async () => { throw new SyntaxError("<html>"); }));
    await expect(getAiMaterialHistory(user)).rejects.toMatchObject({ message: "AI 教材服務暫時無法使用", status: 502, usage: null });
});

test("empty 2xx body resolves to {}; network and token failures propagate", async () => {
    fetch.mockResolvedValueOnce(reply(true, 204, async () => { throw new SyntaxError("end"); }));
    await expect(markAiMaterialReviewed(user, "m")).resolves.toEqual({});
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(getAiMaterialUsage(user)).rejects.toThrow("Failed to fetch");
    user.getIdToken.mockRejectedValueOnce(new Error("token expired"));
    await expect(getAiMaterialUsage(user)).rejects.toThrow("token expired");
});

test("concurrent duplicate generate calls each send their own request", async () => {
    await Promise.all([generateAiMaterial(user, { topic: "a" }), generateAiMaterial(user, { topic: "a" })]);
    expect(fetch).toHaveBeenCalledTimes(2);
    expect(user.getIdToken).toHaveBeenCalledTimes(2);
});
