import {
    cancelStoreCheckout, createStoreCheckout, loadAdminStoreOrders, loadStoreConfig, loadStoreOrder, loadStoreOrders,
    syncStoreCheckout, updateStoreFulfillment, updateStoreShippingMethod
} from "./storeService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const request = () => ({ url: fetch.mock.calls[0][0], headers: fetch.mock.calls[0][1].headers, body: JSON.parse(fetch.mock.calls[0][1].body) });
const session = { access_token: "buyer-session-token" };
let admin;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ ok: 1 })));
    admin = { uid: "fixture-admin", getIdToken: jest.fn().mockResolvedValue("firebase-token") };
});

test("catalog is anonymous", async () => {
    await loadStoreConfig();
    expect(request()).toEqual({
        url: "https://project.supabase.co/functions/v1/store-commerce",
        headers: { "Content-Type": "application/json", apikey: "public-anon-key" },
        body: { action: "catalog" }
    });
});

test.each([
    [() => createStoreCheckout(session, { items: [{ id: 1, qty: 1 }] }), { action: "create_checkout", items: [{ id: 1, qty: 1 }] }],
    [() => loadStoreOrders(session), { action: "orders" }],
    [() => loadStoreOrder(session, "AE-1"), { action: "order", order_number: "AE-1" }],
    [() => syncStoreCheckout(session, "cs_test_1"), { action: "sync", checkout_session_id: "cs_test_1" }],
    [() => cancelStoreCheckout(session, "AE-1"), { action: "cancel_checkout", order_number: "AE-1" }]
])("buyer action %# uses the buyer session bearer and no Firebase header", async (call, expected) => {
    await call();
    expect(request().headers.Authorization).toBe("Bearer buyer-session-token");
    expect(request().headers).not.toHaveProperty("X-Alan-Firebase-Token");
    expect(request().body).toEqual(expected);
});

test("buyer action without a session sends no Authorization header", async () => {
    await loadStoreOrders(null);
    expect(request().headers).not.toHaveProperty("Authorization");
});

test.each([
    [() => loadAdminStoreOrders(admin), { action: "admin_orders" }],
    [() => updateStoreFulfillment(admin, { order_number: "AE-1", status: "shipped" }), { action: "update_fulfillment", order_number: "AE-1", status: "shipped" }],
    [() => updateStoreShippingMethod(admin, { order_number: "AE-1", method: "post" }), { action: "update_shipping_method", order_number: "AE-1", method: "post" }]
])("admin action %# sends the Firebase ID token header", async (call, expected) => {
    await call();
    expect(request().headers["X-Alan-Firebase-Token"]).toBe("firebase-token");
    expect(request().headers).not.toHaveProperty("Authorization");
    expect(request().body).toEqual(expected);
});

test("errors expose message, code and status; malformed JSON falls back", async () => {
    fetch.mockResolvedValueOnce(reply(false, 409, async () => ({ error: "庫存不足", code: "out_of_stock" })));
    await expect(createStoreCheckout(session, {})).rejects.toMatchObject({ message: "庫存不足", code: "out_of_stock", status: 409 });
    fetch.mockResolvedValueOnce(reply(false, 503, async () => { throw new SyntaxError("x"); }));
    await expect(loadStoreConfig()).rejects.toMatchObject({ message: "教材商城服務暫時無法使用", code: null, status: 503 });
    fetch.mockRejectedValueOnce(new TypeError("offline"));
    await expect(loadStoreConfig()).rejects.toThrow("offline");
    admin.getIdToken.mockRejectedValueOnce(new Error("token expired"));
    await expect(loadAdminStoreOrders(admin)).rejects.toThrow("token expired");
});
