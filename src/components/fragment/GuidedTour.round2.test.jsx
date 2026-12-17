import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import GuidedTour from "./GuidedTour";
import { useAuth } from "../../auth/AuthContext";
import { completeTourProgress, getTourProgress } from "../../services/tourService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/tourService", () => ({ completeTourProgress: jest.fn(), getTourProgress: jest.fn() }));

// The real app opens the tour from a 使用教學 button that dispatches ae:open-tour.
const OpenTourButton = () => (
    <button type="button" onClick={() => window.dispatchEvent(new CustomEvent("ae:open-tour"))}>使用教學</button>
);

const renderTour = (role = "student") => {
    useAuth.mockReturnValue({ firebaseUser: { uid: "u1" }, role });
    getTourProgress.mockResolvedValue({ progress: { completed: true } });
    return render(<MemoryRouter initialEntries={["/student/settings"]}><OpenTourButton /><GuidedTour /></MemoryRouter>);
};

const openFromTrigger = () => {
    const trigger = screen.getByRole("button", { name: "使用教學" });
    trigger.focus();
    act(() => { fireEvent.click(trigger); });
    return trigger;
};

beforeEach(() => {
    jest.clearAllMocks();
    completeTourProgress.mockResolvedValue({ success: true });
    document.body.removeAttribute("style");
});

describe("regression: GuidedTour keyboard support", () => {
    it("regression: Escape closes the tour and saves it like 跳過", async () => {
        renderTour();
        openFromTrigger();
        expect(screen.getByRole("dialog", { name: "歡迎來到 Alan English" })).toBeInTheDocument();

        fireEvent.keyDown(document, { key: "Escape", code: "Escape", keyCode: 27 });
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        await waitFor(() => expect(completeTourProgress).toHaveBeenCalledWith({ uid: "u1" }, "student-system-tour", 2));
    });

    it("regression: focus moves into the dialog when it opens and returns to the trigger when it closes", () => {
        renderTour("teacher");
        const trigger = openFromTrigger();
        const dialog = screen.getByRole("dialog");
        expect(dialog).toHaveFocus();

        fireEvent.keyDown(document, { key: "Escape" });
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        expect(trigger).toHaveFocus();
    });

    it("focus also returns to the trigger after 完成導覽 / 跳過", () => {
        renderTour();
        const trigger = openFromTrigger();
        fireEvent.click(screen.getByRole("button", { name: "跳過" }));
        expect(trigger).toHaveFocus();
    });

    it("other keys and Escape after closing do nothing", () => {
        renderTour();
        openFromTrigger();
        fireEvent.keyDown(document, { key: "Enter" });
        expect(screen.getByRole("dialog")).toBeInTheDocument();
        fireEvent.keyDown(document, { key: "Escape" });
        expect(completeTourProgress).toHaveBeenCalledTimes(1);
        fireEvent.keyDown(document, { key: "Escape" });
        expect(completeTourProgress).toHaveBeenCalledTimes(1);
    });
});
