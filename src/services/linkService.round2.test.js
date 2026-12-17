import { createManagedLink, deleteManagedLink, getManagedLinks, getPublicLinks, LINK_CATEGORIES, updateManagedLink } from "./linkService";
import { supabase } from "../components/Pages/supabase-config";

jest.mock("../components/Pages/supabase-config", () => ({
    supabaseUrl: "https://project.supabase.co",
    supabaseKey: "public-anon-key",
    supabase: { from: jest.fn() }
}));

const query = result => {
    const chain = { calls: [] };
    ["select", "eq", "order"].forEach(name => { chain[name] = jest.fn((...args) => { chain.calls.push([name, ...args]); return chain; }); });
    chain.then = (resolve, reject) => Promise.resolve(result).then(resolve, reject);
    return chain;
};
const reply = (ok, status, json) => ({ ok, status, json });

describe("getPublicLinks", () => {
    test("reads only active links with the public column list", async () => {
        const chain = query({ data: [], error: null });
        supabase.from.mockReturnValue(chain);
        await expect(getPublicLinks()).resolves.toEqual([]);
        expect(supabase.from).toHaveBeenCalledWith("links");
        expect(chain.calls).toContainEqual(["select", "id,title,url,category,sort_order"]);
        expect(chain.calls).toContainEqual(["eq", "is_active", true]);
    });

    test("null data becomes an empty list and a Supabase error is thrown", async () => {
        supabase.from.mockReturnValue(query({ data: null, error: null }));
        await expect(getPublicLinks()).resolves.toEqual([]);
        const failure = new Error("permission denied");
        supabase.from.mockReturnValue(query({ data: null, error: failure }));
        await expect(getPublicLinks()).rejects.toBe(failure);
    });

    test("returns every row (sorted by the shared helper)", async () => {
        const rows = [
            { id: 1, title: "B", url: "https://a", category: "exercise", sort_order: 2 },
            { id: 2, title: "A", url: "https://b", category: "exercise", sort_order: 1 }
        ];
        supabase.from.mockReturnValue(query({ data: rows, error: null }));
        const result = await getPublicLinks();
        expect(result.map(row => row.id).sort()).toEqual([1, 2]);
    });
});

describe("link-manager", () => {
    let user;
    beforeEach(() => {
        global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ links: [] })));
        user = { uid: "fixture-admin", getIdToken: jest.fn().mockResolvedValue("id-token") };
    });

    test.each([
        [() => getManagedLinks(user), { action: "list" }],
        [() => createManagedLink(user, { title: "T", url: "https://x", category: "special" }), { action: "create", title: "T", url: "https://x", category: "special" }],
        [() => updateManagedLink(user, { id: 3, title: "T2" }), { action: "update", id: 3, title: "T2" }],
        [() => deleteManagedLink(user, 3), { action: "delete", id: 3 }]
    ])("payload %#", async (call, expected) => {
        await call();
        expect(fetch.mock.calls[0][0]).toBe("https://project.supabase.co/functions/v1/link-manager");
        expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer id-token");
        expect(JSON.parse(fetch.mock.calls[0][1].body)).toEqual(expected);
    });

    test("signed out / error", async () => {
        await expect(getManagedLinks(null)).rejects.toThrow("請先登入");
        fetch.mockResolvedValueOnce(reply(false, 400, async () => ({ error: "網址格式錯誤" })));
        await expect(createManagedLink(user, {})).rejects.toMatchObject({ message: "網址格式錯誤", status: 400 });
    });

    test("categories are fixed", () => {
        expect(LINK_CATEGORIES.map(item => item.value)).toEqual(["special", "exercise", "listening", "discovery", "speedphonics"]);
    });
});
