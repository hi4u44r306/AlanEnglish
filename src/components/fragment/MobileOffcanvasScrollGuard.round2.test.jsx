import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MobileOffcanvasScrollGuard from "./MobileOffcanvasScrollGuard";
import StudentNavbar from "./StudentNavbar";

// Round 2: the student settings drawer (StudentNavbar's Offcanvas) must be pinned by the same guard as the
// staff drawer. Bootstrap only sets `overflow: hidden` on <body>, which iOS Safari ignores, so the page behind
// kept scrolling on iPhone. Here the REAL StudentNavbar + react-bootstrap Offcanvas run together with the guard.
jest.mock("./StudentGrowthHeader", () => () => <div data-testid="growth-header" />);
jest.mock("../../hooks/useCachedStudentAvatarUrl", () => ({ useCachedStudentAvatarUrl: () => "" }));
jest.mock("../../utils/adventureAssetWarmup", () => ({ warmAdventureAssets: jest.fn() }));

const props = {
    categories: [],
    firebaseUser: { uid: "student-1" },
    growthSummary: null,
    growthLoading: false,
    growthError: null,
    onGrowthRetry: jest.fn(),
    hasAiPremium: false,
    hasRewardsAccess: false,
    loading: false,
    loggingOut: false,
    navError: null,
    notifications: [],
    onLogout: jest.fn(),
    onNotificationRead: jest.fn(),
    onOpenTour: jest.fn(),
    profile: { name: "小明", learner_type: "academy_student", membership: { is_active: true, effective_access: { features: { assignments: true } } } },
    scrolled: false
};

const renderWithGuard = () => render(
    <MemoryRouter initialEntries={["/student/settings"]}>
        <MobileOffcanvasScrollGuard />
        <StudentNavbar {...props} />
    </MemoryRouter>
);

const drawer = () => document.getElementById("student-navigation-drawer");
const isPinned = () => document.body.classList.contains("ae-offcanvas-scroll-locked")
    && document.documentElement.classList.contains("ae-offcanvas-scroll-locked")
    && document.body.style.position === "fixed";

beforeEach(() => {
    window.scrollTo = jest.fn();
    Object.defineProperty(window, "scrollY", { configurable: true, value: 300 });
    jest.spyOn(window, "requestAnimationFrame").mockImplementation(callback => { callback(0); return 0; });
    window.matchMedia = query => ({
        matches: false, media: query, onchange: null,
        addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false
    });
});

afterEach(() => {
    jest.restoreAllMocks();
    document.body.removeAttribute("style");
    document.documentElement.removeAttribute("style");
    document.body.className = "";
    document.documentElement.className = "";
});

describe("regression: student settings drawer is covered by MobileOffcanvasScrollGuard (iPhone background scroll)", () => {
    it("regression: opening the student drawer pins the page; closing it restores the page and scroll position", async () => {
        renderWithGuard();
        expect(isPinned()).toBe(false);

        fireEvent.click(screen.getByRole("button", { name: "開啟功能選單" }));
        await waitFor(() => expect(drawer()).toHaveClass("show"));
        await waitFor(() => expect(isPinned()).toBe(true));
        expect(document.body.style.top).toBe("-300px");
        expect(document.body.style.overflow).toBe("hidden");
        expect(document.documentElement.style.overflow).toBe("hidden");

        fireEvent.click(screen.getByRole("button", { name: "關閉選單" }));
        await waitFor(() => expect(drawer()).toBeNull());
        await waitFor(() => expect(isPinned()).toBe(false), { timeout: 1000 });
        expect(document.body.style.position).toBe("");
        expect(document.body.style.top).toBe("");
        expect(document.body.style.overflow).toBe("");
        expect(document.documentElement.style.overflow).toBe("");
        expect(window.scrollTo).toHaveBeenCalledWith(0, 300);
    });

    it("regression: unmounting while the student drawer is open leaves the page scrollable", async () => {
        const { unmount } = renderWithGuard();
        fireEvent.click(screen.getByRole("button", { name: "開啟功能選單" }));
        await waitFor(() => expect(isPinned()).toBe(true));

        unmount();
        expect(isPinned()).toBe(false);
        expect(document.body.style.position).toBe("");
        expect(document.body.style.top).toBe("");
        expect(document.documentElement.style.overflow).toBe("");
        expect(window.scrollTo).toHaveBeenCalledWith(0, 300);
    });

    it("regression: an overscroll swipe at the top of the drawer list is blocked so it cannot drag the page", async () => {
        renderWithGuard();
        fireEvent.click(screen.getByRole("button", { name: "開啟功能選單" }));
        await waitFor(() => expect(isPinned()).toBe(true));

        const list = drawer().querySelector(".offcanvas-body");
        fireEvent.touchStart(list, { touches: [{ clientY: 100 }] });
        const moveEvent = new Event("touchmove", { bubbles: true, cancelable: true });
        moveEvent.touches = [{ clientY: 160 }];
        list.dispatchEvent(moveEvent);
        expect(moveEvent.defaultPrevented).toBe(true);
    });
});
