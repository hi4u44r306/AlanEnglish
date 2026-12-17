import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, waitFor } from "@testing-library/react";
import MobileOffcanvasScrollGuard from "./MobileOffcanvasScrollGuard";

// The guard watches the DOM for an open `.ae-mobile-offcanvas` (MainNavbar's drawer) and pins the page behind it.
const addDrawer = (className = "ae-mobile-offcanvas offcanvas show") => {
    const drawer = document.createElement("div");
    drawer.className = className;
    const body = document.createElement("div");
    body.className = "offcanvas-body";
    drawer.appendChild(body);
    document.body.appendChild(drawer);
    return { drawer, body };
};

const isLocked = () => document.body.classList.contains("ae-offcanvas-scroll-locked")
    && document.documentElement.classList.contains("ae-offcanvas-scroll-locked")
    && document.body.style.position === "fixed";

beforeEach(() => {
    window.scrollTo = jest.fn();
    Object.defineProperty(window, "scrollY", { configurable: true, value: 420 });
    jest.spyOn(window, "requestAnimationFrame").mockImplementation(callback => { callback(0); return 0; });
});

afterEach(() => {
    jest.restoreAllMocks();
    document.querySelectorAll(".ae-mobile-offcanvas, .offcanvas").forEach(node => node.remove());
    document.body.removeAttribute("style");
    document.documentElement.removeAttribute("style");
    document.body.className = "";
    document.documentElement.className = "";
});

describe("MobileOffcanvasScrollGuard", () => {
    it("pins the page while the drawer is open and returns to the same scroll position after close", async () => {
        render(<MobileOffcanvasScrollGuard />);
        expect(isLocked()).toBe(false);

        const { drawer } = addDrawer();
        await waitFor(() => expect(isLocked()).toBe(true));
        expect(document.body.style.top).toBe("-420px");
        expect(document.body.style.overflow).toBe("hidden");
        expect(document.documentElement.style.overflow).toBe("hidden");

        drawer.remove();
        await waitFor(() => expect(isLocked()).toBe(false), { timeout: 1000 });
        expect(document.body.style.top).toBe("");
        expect(document.body.style.overflow).toBe("");
        expect(document.documentElement.style.overflow).toBe("");
        expect(window.scrollTo).toHaveBeenCalledWith(0, 420);
    });

    it("also locks during the `showing` enter transition", async () => {
        render(<MobileOffcanvasScrollGuard />);
        addDrawer("ae-mobile-offcanvas offcanvas showing");
        await waitFor(() => expect(isLocked()).toBe(true));
    });

    it("ignores offcanvases that did not opt in (the student drawer now opts in; see the round2 test)", async () => {
        render(<MobileOffcanvasScrollGuard />);
        addDrawer("some-other-drawer offcanvas show");
        await act(async () => { await Promise.resolve(); });
        expect(isLocked()).toBe(false);
    });

    it("stays locked through rapid close / reopen (the 80 ms unlock is cancelled)", async () => {
        render(<MobileOffcanvasScrollGuard />);
        const first = addDrawer();
        await waitFor(() => expect(isLocked()).toBe(true));
        first.drawer.remove();
        await act(async () => { await Promise.resolve(); });
        addDrawer();
        await act(async () => { await new Promise(resolve => setTimeout(resolve, 150)); });
        expect(isLocked()).toBe(true);
        expect(document.body.style.top).toBe("-420px");
    });

    it("restores the page when the guard unmounts while the drawer is still open", async () => {
        const { unmount } = render(<MobileOffcanvasScrollGuard />);
        const { drawer } = addDrawer();
        await waitFor(() => expect(isLocked()).toBe(true));
        drawer.remove();
        unmount();
        expect(isLocked()).toBe(false);
        expect(document.body.style.position).toBe("");
        expect(document.body.style.overflow).toBe("");
        expect(window.scrollTo).toHaveBeenCalledWith(0, 420);
    });

    it("keeps an inline style that the page had before the drawer opened", async () => {
        document.body.style.width = "50%";
        const { unmount } = render(<MobileOffcanvasScrollGuard />);
        const { drawer } = addDrawer();
        await waitFor(() => expect(isLocked()).toBe(true));
        expect(document.body.style.width).toBe("100%");
        drawer.remove();
        await waitFor(() => expect(isLocked()).toBe(false), { timeout: 1000 });
        expect(document.body.style.width).toBe("50%");
        unmount();
    });

    it("clears Bootstrap's leftover modal-open residue when no layer is open", () => {
        document.body.classList.add("modal-open");
        document.body.style.overflow = "hidden";
        document.body.style.paddingRight = "15px";
        const { unmount } = render(<MobileOffcanvasScrollGuard />);
        unmount();
        expect(document.body).not.toHaveClass("modal-open");
        expect(document.body.style.overflow).toBe("");
        expect(document.body.style.paddingRight).toBe("");
    });

    it("re-syncs on pageshow (iOS back-forward cache) and orientation change", async () => {
        render(<MobileOffcanvasScrollGuard />);
        const { drawer } = addDrawer();
        await waitFor(() => expect(isLocked()).toBe(true));
        drawer.remove();
        act(() => { window.dispatchEvent(new Event("pageshow")); });
        act(() => { window.dispatchEvent(new Event("orientationchange")); });
        await waitFor(() => expect(isLocked()).toBe(false), { timeout: 1000 });
    });

    describe("touch scrolling inside the drawer", () => {
        const setupScrollable = async ({ scrollTop, clientHeight = 300, scrollHeight = 900 }) => {
            render(<MobileOffcanvasScrollGuard />);
            const { body } = addDrawer();
            Object.defineProperty(body, "scrollTop", { configurable: true, value: scrollTop });
            Object.defineProperty(body, "clientHeight", { configurable: true, value: clientHeight });
            Object.defineProperty(body, "scrollHeight", { configurable: true, value: scrollHeight });
            await waitFor(() => expect(isLocked()).toBe(true));
            return body;
        };
        const swipe = (element, fromY, toY) => {
            fireEvent.touchStart(element, { touches: [{ clientY: fromY }] });
            const move = new TouchEvent("touchmove", { bubbles: true, cancelable: true, touches: [{ clientY: toY }] });
            element.dispatchEvent(move);
            return move.defaultPrevented;
        };

        it("blocks pull-down at the top so the page behind does not bounce", async () => {
            const body = await setupScrollable({ scrollTop: 0 });
            expect(swipe(body, 100, 160)).toBe(true);
        });

        it("blocks push-up at the bottom", async () => {
            const body = await setupScrollable({ scrollTop: 600 });
            expect(swipe(body, 200, 120)).toBe(true);
        });

        it("lets the drawer list scroll normally in the middle", async () => {
            const body = await setupScrollable({ scrollTop: 300 });
            expect(swipe(body, 200, 120)).toBe(false);
            expect(swipe(body, 120, 200)).toBe(false);
        });
    });
});
