import { addBookCategory, addCatalogBook, deleteBookCategory, deleteCatalogBook, getCatalogAdminBootstrap, updateCatalogBook } from "./catalogAdminService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const body = () => JSON.parse(fetch.mock.calls[0][1].body);
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ ok: 1 })));
    user = { uid: "fixture-admin", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

test.each([
    [() => getCatalogAdminBootstrap(user), { action: "bootstrap" }],
    [() => addBookCategory(user, { name: "Cat" }), { action: "add_category", name: "Cat" }],
    [() => addCatalogBook(user, { title: "B" }), { action: "add_book", title: "B" }],
    [() => updateCatalogBook(user, { id: 2, title: "B2" }), { action: "update_book", id: 2, title: "B2" }],
    [() => deleteCatalogBook(user, 5), { action: "delete_book", book_id: 5 }],
    [() => deleteBookCategory(user, 6), { action: "delete_category", category_id: 6 }]
])("catalog-admin payload %#", async (call, expected) => {
    await expect(call()).resolves.toEqual({ ok: 1 });
    expect(fetch.mock.calls[0][0]).toBe("https://project.supabase.co/functions/v1/catalog-admin");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer id-token");
    expect(body()).toEqual(expected);
});

test("errors surface with status; empty 2xx body resolves to {}", async () => {
    fetch.mockResolvedValueOnce(reply(false, 409, async () => ({ error: "分類仍有書本" })));
    await expect(deleteBookCategory(user, 1)).rejects.toMatchObject({ message: "分類仍有書本", status: 409 });
    fetch.mockResolvedValueOnce(reply(true, 204, async () => { throw new SyntaxError("end"); }));
    await expect(deleteCatalogBook(user, 1)).resolves.toEqual({});
    fetch.mockRejectedValueOnce(new TypeError("offline"));
    await expect(getCatalogAdminBootstrap(user)).rejects.toThrow("offline");
    await expect(getCatalogAdminBootstrap(undefined)).rejects.toThrow("請先登入");
});
