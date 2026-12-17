import { act, renderHook } from "@testing-library/react";
import useRewardGoal from "./useRewardGoal";

const key = uid => `ae-reward-goal-v1:${encodeURIComponent(uid)}`;
beforeEach(() => { localStorage.clear(); jest.restoreAllMocks(); });

test("signed out: choice is kept in memory only", () => {
    const { result } = renderHook(() => useRewardGoal(undefined));
    expect(result.current[0]).toBeNull();
    act(() => result.current[1](7));
    expect(result.current[0]).toBe("7");
    expect(localStorage.length).toBe(0);
});

test("reads the stored goal for the user and saves a new one as a string", () => {
    localStorage.setItem(key("uid/a"), "3");
    const { result } = renderHook(() => useRewardGoal("uid/a"));
    expect(result.current[0]).toBe("3");
    act(() => result.current[1](12));
    expect(result.current[0]).toBe("12");
    expect(localStorage.getItem(key("uid/a"))).toBe("12");
});

test("switching user never shows the previous user's goal", () => {
    localStorage.setItem(key("student-b"), "b-goal");
    const { result, rerender } = renderHook(({ uid }) => useRewardGoal(uid), { initialProps: { uid: "student-a" } });
    act(() => result.current[1]("a-goal"));
    rerender({ uid: "student-b" });
    expect(result.current[0]).toBe("b-goal");
    rerender({ uid: "student-c" });
    expect(result.current[0]).toBeNull();
    rerender({ uid: undefined });
    expect(result.current[0]).toBeNull();
    rerender({ uid: "student-a" });
    expect(result.current[0]).toBe("a-goal");
});

test("over-long values are ignored both when reading and choosing", () => {
    localStorage.setItem(key("u"), "x".repeat(129));
    const { result } = renderHook(() => useRewardGoal("u"));
    expect(result.current[0]).toBeNull();
    act(() => result.current[1]("y".repeat(129)));
    expect(result.current[0]).toBeNull();
    expect(localStorage.getItem(key("u"))).toBe("x".repeat(129));
});

test("blocked storage (Safari private mode) does not crash and keeps the choice for this visit", () => {
    jest.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("SecurityError"); });
    jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("QuotaExceededError"); });
    const { result } = renderHook(() => useRewardGoal("u"));
    expect(result.current[0]).toBeNull();
    act(() => result.current[1](5));
    expect(result.current[0]).toBe("5");
});

test("chooseGoal identity is stable for the same uid", () => {
    const { result, rerender } = renderHook(({ uid }) => useRewardGoal(uid), { initialProps: { uid: "u" } });
    const first = result.current[1];
    rerender({ uid: "u" });
    expect(result.current[1]).toBe(first);
    rerender({ uid: "v" });
    expect(result.current[1]).not.toBe(first);
});
