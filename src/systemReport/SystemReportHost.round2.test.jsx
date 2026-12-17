import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import SystemReportHost from "./SystemReportHost";
import { clearSystemReport, showSystemReport } from "./reportBus";
import { addPendingReport, getPendingReports } from "./pendingReport";

jest.mock("../components/Pages/firebase-config", () => ({ authentication: { currentUser: null } }));
jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://example.supabase.co", supabaseKey: "key" }));

const report = (overrides = {}) => ({ id: "abcd1234-0002", kind: "service_failure", signature: `sig-${Math.random()}`, error_name: "Error", error_message: "x", stack: "", ...overrides });
const setOnline = value => Object.defineProperty(navigator, "onLine", { configurable: true, get: () => value });
let reload;

beforeEach(() => {
    window.sessionStorage.clear();
    window.localStorage.clear();
    clearSystemReport();
    setOnline(true);
    reload = jest.fn();
    Object.defineProperty(window, "location", { configurable: true, value: { ...window.location, reload, pathname: "/", search: "" } });
    global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ success: true }) });
});
afterEach(() => { jest.useRealTimers(); });

test("renders nothing until a report arrives", () => {
    const { container } = render(<SystemReportHost />);
    expect(container).toBeEmptyDOMElement();
});

test("unmount removes online/offline listeners and the delayed resend timer", () => {
    jest.useFakeTimers();
    addPendingReport({ report_id: "pending-1", action: "system_report" });
    const removeSpy = jest.spyOn(window, "removeEventListener");
    const view = render(<SystemReportHost />);
    view.unmount();
    expect(removeSpy).toHaveBeenCalledWith("online", expect.any(Function));
    expect(removeSpy).toHaveBeenCalledWith("offline", expect.any(Function));
    act(() => { jest.advanceTimersByTime(5000); });
    expect(fetch).not.toHaveBeenCalled();
    removeSpy.mockRestore();
});

test("pending reports from a previous visit are resent once after 4 seconds", async () => {
    jest.useFakeTimers();
    addPendingReport({ report_id: "pending-2", action: "system_report" });
    render(<SystemReportHost />);
    act(() => { jest.advanceTimersByTime(3999); });
    expect(fetch).not.toHaveBeenCalled();
    await act(async () => { jest.advanceTimersByTime(1); });
    jest.useRealTimers();
    await waitFor(() => expect(getPendingReports()).toHaveLength(0));
    expect(fetch).toHaveBeenCalledTimes(1);
});

test("after unmount a new report no longer reaches the old dialog", () => {
    const view = render(<SystemReportHost />);
    view.unmount();
    expect(() => act(() => { showSystemReport(report()); })).not.toThrow();
});

test("offline: only 'send report', which keeps the report locally and closes without reloading", async () => {
    setOnline(false);
    global.fetch = jest.fn().mockRejectedValue(new TypeError("offline"));
    render(<SystemReportHost />);
    act(() => { showSystemReport(report()); });
    expect(screen.getByText(/網路好像中斷了/)).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "回報並重新整理" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "只送出回報" }));
    await waitFor(() => expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument());
    expect(reload).not.toHaveBeenCalled();
    expect(getPendingReports()).toHaveLength(1);
});

test("going offline while the dialog is open switches the actions", () => {
    render(<SystemReportHost />);
    act(() => { showSystemReport(report()); });
    expect(screen.getByRole("button", { name: "回報並重新整理" })).toBeInTheDocument();
    act(() => { setOnline(false); window.dispatchEvent(new Event("offline")); });
    expect(screen.getByRole("button", { name: "只送出回報" })).toBeInTheDocument();
});

test("double click sends one report", async () => {
    render(<SystemReportHost />);
    act(() => { showSystemReport(report()); });
    const button = screen.getByRole("button", { name: "回報並重新整理" });
    fireEvent.click(button);
    fireEvent.click(button);
    await waitFor(() => expect(reload).toHaveBeenCalled());
    expect(fetch).toHaveBeenCalledTimes(1);
});

test("Escape and 'later' close ordinary reports but not a page crash", () => {
    render(<SystemReportHost />);
    act(() => { showSystemReport(report()); });
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    act(() => { showSystemReport(report()); });
    fireEvent.click(screen.getByRole("button", { name: "稍後" }));
    expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();

    act(() => { showSystemReport(report({ kind: "render_crash" })); });
    fireEvent.keyDown(screen.getByRole("alertdialog"), { key: "Escape" });
    expect(screen.getByRole("alertdialog")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "稍後" })).not.toBeInTheDocument();
});

test("the note is capped at 200 characters and the first button gets focus", () => {
    render(<SystemReportHost />);
    act(() => { showSystemReport(report({ kind: "chunk_load" })); });
    expect(screen.getByRole("button", { name: "回報並重新整理" })).toHaveFocus();
    const field = screen.getByPlaceholderText(/按下一題/);
    fireEvent.change(field, { target: { value: "字".repeat(250) } });
    expect(field.value).toHaveLength(200);
});

test("'just reload' reloads without sending", () => {
    render(<SystemReportHost />);
    act(() => { showSystemReport(report()); });
    fireEvent.click(screen.getByRole("button", { name: "只重新整理" }));
    expect(reload).toHaveBeenCalled();
    expect(fetch).not.toHaveBeenCalled();
});
