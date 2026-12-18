import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter } from "react-router-dom";
import GuidedTour from "./GuidedTour";
import { useAuth } from "../../auth/AuthContext";
import { completeTourProgress, getTourProgress } from "../../services/tourService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/tourService", () => ({ completeTourProgress: jest.fn(), getTourProgress: jest.fn() }));

const renderTour = ({ role = "student", path = "/student/dashboard", completed = true } = {}) => {
    useAuth.mockReturnValue({ firebaseUser: { uid: "u1" }, role });
    getTourProgress.mockResolvedValue({ progress: { completed } });
    return render(<MemoryRouter initialEntries={[path]}><GuidedTour /></MemoryRouter>);
};

const openTour = () => act(() => { window.dispatchEvent(new CustomEvent("ae:open-tour")); });

beforeEach(() => {
    jest.clearAllMocks();
    completeTourProgress.mockResolvedValue({ success: true });
    document.body.removeAttribute("style");
});

describe("GuidedTour buttons", () => {
    it("opens on ae:open-tour and walks forward / back with 下一步 and 上一步", () => {
        renderTour();
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        openTour();
        const dialog = screen.getByRole("dialog", { name: "歡迎來到 Alan English" });
        expect(dialog).toHaveTextContent("1 / 5");
        expect(screen.queryByRole("button", { name: "← 上一步" })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "下一步 →" }));
        expect(dialog).toHaveTextContent("2 / 5");
        expect(screen.getByText("我的進度")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "← 上一步" }));
        expect(dialog).toHaveTextContent("1 / 5");
    });

    it("完成導覽 on the last step closes the tour and saves progress", async () => {
        renderTour();
        openTour();
        for (let index = 0; index < 4; index += 1) fireEvent.click(screen.getByRole("button", { name: "下一步 →" }));
        fireEvent.click(screen.getByRole("button", { name: "完成導覽 ✓" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        await waitFor(() => expect(completeTourProgress).toHaveBeenCalledWith({ uid: "u1" }, "student-system-tour", 2));
    });

    it("跳過 closes the tour immediately and saves progress", async () => {
        renderTour({ role: "teacher" });
        openTour();
        expect(screen.getByRole("dialog", { name: "Alan English 管理功能導覽" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "跳過" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        await waitFor(() => expect(completeTourProgress).toHaveBeenCalledWith({ uid: "u1" }, "staff-system-tour", 2));
    });

    it("buttons work from the keyboard (Enter and Space)", async () => {
        const user = userEvent.setup();
        renderTour();
        openTour();
        screen.getByRole("button", { name: "下一步 →" }).focus();
        await user.keyboard("{Enter}");
        expect(screen.getByRole("dialog")).toHaveTextContent("2 / 5");
        screen.getByRole("button", { name: "下一步 →" }).focus();
        await user.keyboard(" ");
        expect(screen.getByRole("dialog")).toHaveTextContent("3 / 5");
        screen.getByRole("button", { name: "跳過" }).focus();
        await user.keyboard("{Enter}");
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    });

    it("shows the first-run tour automatically when it was never completed", async () => {
        renderTour({ completed: false });
        expect(await screen.findByRole("dialog", {}, { timeout: 2000 })).toBeInTheDocument();
        expect(getTourProgress).toHaveBeenCalledWith({ uid: "u1" }, "student-system-tour", 2);
    });

    it("opens the conversation tour on the conversation page", () => {
        renderTour({ path: "/student/conversation" });
        openTour();
        expect(screen.getByRole("dialog", { name: "英文對話使用教學" })).toBeInTheDocument();
    });

    it("still closes when saving progress fails", async () => {
        const warn = jest.spyOn(console, "warn").mockImplementation(() => {});
        completeTourProgress.mockRejectedValueOnce(new Error("offline"));
        renderTour();
        openTour();
        fireEvent.click(screen.getByRole("button", { name: "跳過" }));
        expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
        await waitFor(() => expect(warn).toHaveBeenCalled());
        warn.mockRestore();
    });
});

describe("GuidedTour body scroll lock", () => {
    it("locks the page while the tour is open and restores it afterwards", () => {
        renderTour();
        openTour();
        expect(document.body.style.overflow).toBe("hidden");
        fireEvent.click(screen.getByRole("button", { name: "跳過" }));
        expect(document.body.style.overflow).toBe("");
    });

    it("restores the page when unmounted while the tour is open", () => {
        const { unmount } = renderTour();
        openTour();
        unmount();
        expect(document.body.style.overflow).toBe("");
    });

    it("regression: opening the tour while the menu drawer is still closing does not leave the page frozen", () => {
        // 使用教學 in the menu closes the drawer and opens the tour 220 ms later, while the drawer's
        // 300 ms exit animation still holds body overflow:hidden. The drawer then releases its lock.
        renderTour();
        document.body.style.overflow = "hidden"; // drawer still closing
        openTour();
        document.body.style.overflow = ""; // drawer finished closing and restored the page
        document.body.style.overflow = "hidden"; // tour keeps its own lock while open
        fireEvent.click(screen.getByRole("button", { name: "跳過" }));
        expect(document.body.style.overflow).toBe("");
    });

    it("regression: background stays locked after the menu drawer clears the body overflow", () => {
        renderTour();
        openTour();
        document.body.style.removeProperty("overflow"); // drawer scroll guard cleaning up after closing
        expect(document.body).toHaveClass("ae-tour-scroll-locked");
        expect(document.documentElement).toHaveClass("ae-tour-scroll-locked");
        fireEvent.click(screen.getByRole("button", { name: "跳過" }));
        expect(document.body).not.toHaveClass("ae-tour-scroll-locked");
        expect(document.documentElement).not.toHaveClass("ae-tour-scroll-locked");
    });

    it("keeps the page locked when the tour closes on top of another layer that is still open", () => {
        renderTour();
        const drawer = document.createElement("div");
        drawer.className = "offcanvas show";
        document.body.appendChild(drawer);
        document.body.style.overflow = "hidden";
        openTour();
        fireEvent.click(screen.getByRole("button", { name: "跳過" }));
        expect(document.body.style.overflow).toBe("hidden");
        drawer.remove();
    });
});
