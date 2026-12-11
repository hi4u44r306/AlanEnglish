import { callEdgeFunction, callPublicEdgeFunction } from "./edgeFunctionClient";

jest.mock("../components/Pages/supabase-config", () => ({
    supabaseUrl: "https://project.supabase.co",
    supabaseKey: "public-anon-key"
}));

const response = (ok, status, json) => ({ ok, status, json });

describe("callEdgeFunction", () => {
    let firebaseUser;
    beforeEach(() => {
        global.fetch = jest.fn().mockResolvedValue(response(true, 200, async () => ({ ok: 1 })));
        firebaseUser = { uid: "fixture", role: "admin", getIdToken: jest.fn().mockResolvedValue("firebase-id-token") };
    });

    test("sends Firebase token, anon key and JSON body to the function URL", async () => {
        await expect(callEdgeFunction("content-access", firebaseUser, { action: "catalog" })).resolves.toEqual({ ok: 1 });
        const [url, request] = fetch.mock.calls[0];
        expect(url).toBe("https://project.supabase.co/functions/v1/content-access");
        expect(request).toEqual({
            method: "POST",
            headers: {
                "Content-Type": "application/json",
                Authorization: "Bearer firebase-id-token",
                apikey: "public-anon-key"
            },
            body: JSON.stringify({ action: "catalog" })
        });
    });

    test("default body is an empty object and the user's role is never sent", async () => {
        await callEdgeFunction("x", firebaseUser);
        expect(fetch.mock.calls[0][1].body).toBe("{}");
    });

    test("rejects without a user and does not call fetch", async () => {
        await expect(callEdgeFunction("x", null)).rejects.toThrow("請先登入 Alan English");
        expect(fetch).not.toHaveBeenCalled();
    });

    test("non-2xx exposes message, status, code and details", async () => {
        fetch.mockResolvedValueOnce(response(false, 422, async () => ({ error: "資料錯誤", code: "invalid", details: { field: "a" } })));
        await expect(callEdgeFunction("x", firebaseUser)).rejects.toMatchObject({
            message: "資料錯誤", status: 422, code: "invalid", details: { field: "a" }
        });
    });

    test("non-2xx with malformed JSON uses fallback and null code/details", async () => {
        fetch.mockResolvedValueOnce(response(false, 500, async () => { throw new SyntaxError("bad"); }));
        await expect(callEdgeFunction("membership-manager", firebaseUser)).rejects.toMatchObject({
            message: "membership-manager 服務暫時無法使用", status: 500, code: null, details: null
        });
    });

    test("2xx with empty body resolves to {}", async () => {
        fetch.mockResolvedValueOnce(response(true, 204, async () => { throw new SyntaxError("end"); }));
        await expect(callEdgeFunction("x", firebaseUser)).resolves.toEqual({});
    });

    test("network failure and token failure propagate", async () => {
        fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
        await expect(callEdgeFunction("x", firebaseUser)).rejects.toThrow("Failed to fetch");
        firebaseUser.getIdToken.mockRejectedValueOnce(new Error("token expired"));
        await expect(callEdgeFunction("x", firebaseUser)).rejects.toThrow("token expired");
        expect(fetch).toHaveBeenCalledTimes(1);
    });
});

describe("callPublicEdgeFunction", () => {
    beforeEach(() => {
        global.fetch = jest.fn().mockResolvedValue(response(true, 200, async () => ({ plans: [] })));
    });

    test("anonymous call sends only apikey, no Authorization", async () => {
        await expect(callPublicEdgeFunction("public-plans", { a: 1 })).resolves.toEqual({ plans: [] });
        const [url, request] = fetch.mock.calls[0];
        expect(url).toBe("https://project.supabase.co/functions/v1/public-plans");
        expect(request.headers).toEqual({ "Content-Type": "application/json", apikey: "public-anon-key" });
        expect(request.body).toBe(JSON.stringify({ a: 1 }));
    });

    test("adds Firebase token when a user is given", async () => {
        const user = { getIdToken: jest.fn().mockResolvedValue("tok") };
        await callPublicEdgeFunction("public-plans", undefined, user);
        expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer tok");
        expect(fetch.mock.calls[0][1].body).toBe("{}");
    });

    test("non-2xx throws with status and code; malformed JSON falls back", async () => {
        fetch.mockResolvedValueOnce(response(false, 429, async () => ({ error: "太頻繁", code: "rate_limited" })));
        await expect(callPublicEdgeFunction("p")).rejects.toMatchObject({ message: "太頻繁", status: 429, code: "rate_limited" });
        fetch.mockResolvedValueOnce(response(false, 503, async () => { throw new Error("x"); }));
        await expect(callPublicEdgeFunction("p")).rejects.toMatchObject({ message: "p 服務暫時無法使用", status: 503, code: null });
    });

    test("network failure propagates", async () => {
        fetch.mockRejectedValueOnce(new TypeError("offline"));
        await expect(callPublicEdgeFunction("p")).rejects.toThrow("offline");
    });
});
