import { callEdgeFunction } from "./edgeFunctionClient";
import { getAccessibleBook, getAccessibleCatalog } from "./contentAccessService";

jest.mock("./edgeFunctionClient", () => ({ callEdgeFunction: jest.fn() }));

describe("contentAccessService", () => {
    const user = { uid: "fixture", role: "admin" };
    beforeEach(() => {
        callEdgeFunction.mockReset().mockResolvedValue({ books: [] });
    });

    test("catalog asks the backend; no client-side entitlement data is sent", async () => {
        await expect(getAccessibleCatalog(user)).resolves.toEqual({ books: [] });
        expect(callEdgeFunction).toHaveBeenCalledWith("content-access", user, { action: "catalog" });
    });

    test("book sends only the book code", async () => {
        await getAccessibleBook(user, "AE-1");
        expect(callEdgeFunction).toHaveBeenCalledWith("content-access", user, { action: "book", book_code: "AE-1" });
    });

    test("errors from the edge client propagate", async () => {
        const error = Object.assign(new Error("沒有此教材權限"), { status: 403 });
        callEdgeFunction.mockRejectedValueOnce(error);
        await expect(getAccessibleBook(user, "X")).rejects.toBe(error);
    });
});
