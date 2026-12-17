import { listSupportTickets, submitSupportTicket, updateSupportTicket } from "./supportService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const request = () => ({ url: fetch.mock.calls[0][0], headers: fetch.mock.calls[0][1].headers, body: JSON.parse(fetch.mock.calls[0][1].body) });
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ success: true, tickets: [] })));
    user = { uid: "fixture", getIdToken: jest.fn().mockResolvedValue("fresh-token") };
});

test("signed-in submit uses a refreshed token", async () => {
    await submitSupportTicket(user, { category: "bug", message: "hello" });
    expect(user.getIdToken).toHaveBeenCalledWith(true);
    expect(request()).toEqual({
        url: "https://project.supabase.co/functions/v1/support-manager",
        headers: { "Content-Type": "application/json", apikey: "public-anon-key", Authorization: "Bearer fresh-token" },
        body: { action: "submit", category: "bug", message: "hello" }
    });
});

test("guest submit has no Authorization; objects without getIdToken count as guests", async () => {
    await submitSupportTicket(null, { message: "x" });
    expect(request().headers).not.toHaveProperty("Authorization");
    fetch.mockClear();
    await submitSupportTicket({ uid: "no-token-fn" }, { message: "x" });
    expect(request().headers).not.toHaveProperty("Authorization");
});

test("list default kind and update payload", async () => {
    await listSupportTickets(user);
    expect(request().body).toEqual({ action: "list", kind: "all" });
    fetch.mockClear();
    await updateSupportTicket(user, { id: 4, status: "closed" });
    expect(request().body).toEqual({ action: "update", id: 4, status: "closed" });
});

test("network failure becomes a friendly message", async () => {
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(submitSupportTicket(null, {})).rejects.toThrow("無法連線至客服服務");
});

test("non-2xx and 2xx with success:false both throw", async () => {
    fetch.mockResolvedValueOnce(reply(false, 400, async () => ({ error: "內容太短" })));
    await expect(submitSupportTicket(null, {})).rejects.toThrow("內容太短");
    fetch.mockResolvedValueOnce(reply(true, 200, async () => ({ success: false, error: "已關閉" })));
    await expect(updateSupportTicket(user, {})).rejects.toThrow("已關閉");
    fetch.mockResolvedValueOnce(reply(false, 500, async () => { throw new SyntaxError("x"); }));
    await expect(listSupportTickets(user)).rejects.toThrow("客服服務暫時無法使用");
});

test("empty 2xx body resolves to {}", async () => {
    fetch.mockResolvedValueOnce(reply(true, 204, async () => { throw new SyntaxError("end"); }));
    await expect(listSupportTickets(user)).resolves.toEqual({});
});
