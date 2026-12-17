import React from "react";
import { act, render } from "@testing-library/react";
import useSpeakingAttention, { SPEAKING_ATTENTION_THROTTLE_MS, SPEAKING_IDLE_MS } from "./useSpeakingAttention";
import { recordSpeakingAttention } from "../services/learningActivityService";

jest.mock("../services/learningActivityService", () => ({ recordSpeakingAttention: jest.fn() }));

const Probe = props => { useSpeakingAttention(props); return null; };
const user = { uid: "s1" };
const setVisibility = value => {
    Object.defineProperty(document, "visibilityState", { configurable: true, get: () => value });
    document.dispatchEvent(new Event("visibilitychange"));
};

beforeEach(() => {
    jest.useFakeTimers();
    recordSpeakingAttention.mockImplementation(() => Promise.resolve());
    setVisibility("visible");
    recordSpeakingAttention.mockClear();
});
afterEach(() => { jest.useRealTimers(); });

test("unmount removes listeners and the idle timer", () => {
    const view = render(<Probe firebaseUser={user} role="student" questionSetId={7} mode="easy" busy={false} />);
    view.unmount();
    act(() => setVisibility("hidden"));
    act(() => { jest.advanceTimersByTime(SPEAKING_IDLE_MS * 3); });
    expect(recordSpeakingAttention).not.toHaveBeenCalled();
});

test("signed out or no question set records nothing", () => {
    render(<Probe firebaseUser={null} role="student" questionSetId={7} mode="easy" busy={false} />);
    render(<Probe firebaseUser={user} role="student" questionSetId={null} mode="easy" busy={false} />);
    act(() => setVisibility("hidden"));
    act(() => { jest.advanceTimersByTime(SPEAKING_IDLE_MS * 2); });
    expect(recordSpeakingAttention).not.toHaveBeenCalled();
});

test("a recorder that throws or rejects never breaks practice", async () => {
    recordSpeakingAttention.mockImplementationOnce(() => { throw new Error("sync"); });
    render(<Probe firebaseUser={user} role="student" questionSetId="7" mode="easy" busy={false} />);
    expect(() => act(() => setVisibility("hidden"))).not.toThrow();
    act(() => setVisibility("visible"));
    recordSpeakingAttention.mockImplementationOnce(() => Promise.reject(new Error("async")));
    act(() => { jest.advanceTimersByTime(SPEAKING_IDLE_MS + 1); });
    expect(recordSpeakingAttention).toHaveBeenLastCalledWith(user, { reason: "idle", question_set_id: 7, mode: "easy" });
    await Promise.resolve();
});

test("hidden after the throttle window is recorded again", () => {
    render(<Probe firebaseUser={user} role="student" questionSetId={7} mode="easy" busy={false} />);
    act(() => setVisibility("hidden"));
    act(() => setVisibility("visible"));
    act(() => { jest.advanceTimersByTime(SPEAKING_ATTENTION_THROTTLE_MS + 1); });
    act(() => setVisibility("hidden"));
    expect(recordSpeakingAttention).toHaveBeenCalledTimes(2);
});

test("idle timer does not fire while the tab is hidden", () => {
    render(<Probe firebaseUser={user} role="student" questionSetId={7} mode="easy" busy={false} />);
    act(() => setVisibility("hidden"));
    recordSpeakingAttention.mockClear();
    act(() => { jest.advanceTimersByTime(SPEAKING_IDLE_MS * 2); });
    expect(recordSpeakingAttention).not.toHaveBeenCalled();
});
