import { act, renderHook } from "@testing-library/react";
import useStaffView from "./useStaffView";
import { clearStaffPageCache, readStaffView, writeStaffView } from "../services/staffPageCache";

const defaults = { search: "", page: 1 };
beforeEach(() => { clearStaffPageCache(); });

test("starts from defaults and persists them for the scope", () => {
    const { result } = renderHook(() => useStaffView("admin-1|accounts", "accounts", defaults, true));
    expect(result.current[0]).toEqual(defaults);
    expect(readStaffView("admin-1|accounts", "accounts")).toEqual(defaults);
});

test("restores a saved view and supports value and updater forms", () => {
    writeStaffView("admin-1|accounts", "accounts", { search: "amy", page: 3 });
    const { result } = renderHook(() => useStaffView("admin-1|accounts", "accounts", defaults, true));
    expect(result.current[0]).toEqual({ search: "amy", page: 3 });
    act(() => result.current[1](current => ({ ...current, page: current.page + 1 })));
    expect(result.current[0]).toEqual({ search: "amy", page: 4 });
    act(() => result.current[1]({ search: "", page: 1 }));
    expect(readStaffView("admin-1|accounts", "accounts")).toEqual({ search: "", page: 1 });
});

test("two updaters in one batch both apply (uses the latest value, not a stale render)", () => {
    const { result } = renderHook(() => useStaffView("s|a", "k", defaults, true));
    act(() => {
        result.current[1](current => ({ ...current, page: current.page + 1 }));
        result.current[1](current => ({ ...current, page: current.page + 1 }));
    });
    expect(result.current[0].page).toBe(3);
});

test("switching staff user (scope) never shows the previous user's filters", () => {
    const { result, rerender } = renderHook(({ scope }) => useStaffView(scope, "accounts", defaults, true), { initialProps: { scope: "admin-a|x" } });
    act(() => result.current[1]({ search: "secret-filter", page: 2 }));
    rerender({ scope: "admin-b|x" });
    expect(result.current[0]).toEqual(defaults);
    act(() => result.current[1](current => ({ ...current, page: 5 })));
    expect(result.current[0]).toEqual({ search: "", page: 5 });
    expect(readStaffView("admin-a|x", "accounts")).toEqual({ search: "secret-filter", page: 2 });
});

test("logout clears saved views so the next login starts fresh", () => {
    const { result, unmount } = renderHook(() => useStaffView("admin-a|x", "accounts", defaults, true));
    act(() => result.current[1]({ search: "amy", page: 2 }));
    unmount();
    clearStaffPageCache("admin-a");
    const next = renderHook(() => useStaffView("admin-a|x", "accounts", defaults, true));
    expect(next.result.current[0]).toEqual(defaults);
});

test("no scope yet (data loading): state works but nothing is stored", () => {
    const { result } = renderHook(() => useStaffView(null, "accounts", defaults, false));
    act(() => result.current[1]({ search: "x", page: 1 }));
    expect(result.current[0]).toEqual({ search: "x", page: 1 });
    expect(readStaffView(null, "accounts")).toBeNull();
});

test("setView after unmount does not throw", () => {
    const { result, unmount } = renderHook(() => useStaffView("s|z", "k", defaults, true));
    const setView = result.current[1];
    unmount();
    expect(() => setView({ search: "late", page: 1 })).not.toThrow();
});
