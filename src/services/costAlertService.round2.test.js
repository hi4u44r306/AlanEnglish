import { acknowledgeCostAlert, getCostAlerts, getServiceCostDashboard, saveServiceCost, subscribeCostAlerts } from "./costAlertService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const body = () => JSON.parse(fetch.mock.calls[0][1].body);
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ alerts: [] })));
    user = { uid: "fixture-admin", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

test.each([
    [() => getCostAlerts(user), { action: "status" }],
    [() => subscribeCostAlerts(user), { action: "subscribe" }],
    [() => acknowledgeCostAlert(user, { id: "a-1", generation: 3, title: "ignored" }), { action: "acknowledge", alert_id: "a-1", generation: 3 }],
    [() => getServiceCostDashboard(user, "2026-12"), { action: "dashboard", month: "2026-12" }],
    [() => saveServiceCost(user, { service: "r2", amount: 10 }), { action: "save_service", service: "r2", amount: 10 }]
])("payload %#", async (call, expected) => {
    await call();
    expect(fetch.mock.calls[0][0]).toBe("https://project.supabase.co/functions/v1/cost-alert-manager");
    expect(fetch.mock.calls[0][1].headers).toEqual({ "Content-Type": "application/json", Authorization: "Bearer id-token", apikey: "public-anon-key" });
    expect(body()).toEqual(expected);
});

test("signed out, server error, malformed JSON, network failure", async () => {
    await expect(getCostAlerts(null)).rejects.toThrow("請先登入");
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce(reply(false, 403, async () => ({ error: "只有管理員可以查看" })));
    await expect(getCostAlerts(user)).rejects.toThrow("只有管理員可以查看");
    fetch.mockResolvedValueOnce(reply(false, 500, async () => { throw new SyntaxError("x"); }));
    await expect(getCostAlerts(user)).rejects.toThrow("成本提醒服務暫時無法使用");
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(getCostAlerts(user)).rejects.toThrow("Failed to fetch");
});

test("regression: an error response whose JSON body is null still gives the friendly message", async () => {
    // Before the fix `result.error` threw "Cannot read properties of null" instead.
    fetch.mockResolvedValueOnce(reply(false, 500, async () => null));
    await expect(getCostAlerts(user)).rejects.toThrow("成本提醒服務暫時無法使用");
});
