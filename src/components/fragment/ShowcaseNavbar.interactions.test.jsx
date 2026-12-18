import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import ShowcaseNavbar from "./ShowcaseNavbar";

const LocationProbe = () => <output aria-label="目前路徑">{useLocation().pathname}</output>;
const BackButton = () => {
    const navigate = useNavigate();
    return <button type="button" onClick={() => navigate(-1)}>瀏覽器上一頁</button>;
};
const path = () => screen.getByLabelText("目前路徑").textContent;
const offcanvas = () => document.getElementById("showcase-navbar-offcanvas");
const isOpen = () => offcanvas()?.classList.contains("show") === true;

beforeEach(() => {
    // matches:false → below the xl breakpoint, i.e. the phone layout with a modal drawer.
    window.matchMedia = query => ({
        matches: false, media: query, onchange: null,
        addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false
    });
});
afterEach(() => {
    document.body.removeAttribute("style");
    document.body.className = "";
});

const renderNavbar = (initialEntries = ["/"]) => render(
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialEntries.length - 1}>
        <ShowcaseNavbar nav1="#features" nav2="#learning" nav4="#faq" />
        <LocationProbe />
        <BackButton />
    </MemoryRouter>
);
const openMenu = async () => {
    fireEvent.click(screen.getByRole("button", { name: "開啟導覽選單" }));
    await waitFor(() => expect(isOpen()).toBe(true));
};
const waitClosed = () => waitFor(() => expect(isOpen()).toBe(false));

describe("ShowcaseNavbar mobile drawer", () => {
    it("toggle opens, X closes, and the label flips", async () => {
        renderNavbar();
        await openMenu();
        expect(screen.getByRole("button", { name: "關閉導覽選單", hidden: true })).toBeInTheDocument();
        expect(document.body).toHaveClass("modal-open");
        fireEvent.click(within(offcanvas()).getByRole("button", { name: "Close" }));
        await waitClosed();
        expect(screen.getByRole("button", { name: "開啟導覽選單" })).toBeInTheDocument();
        await waitFor(() => expect(document.body).not.toHaveClass("modal-open"));
    });

    it("backdrop click closes", async () => {
        renderNavbar();
        await openMenu();
        fireEvent.click(document.querySelector(".offcanvas-backdrop"));
        await waitClosed();
    });

    it("Escape closes", async () => {
        renderNavbar();
        await openMenu();
        fireEvent.keyDown(document, { key: "Escape", code: "Escape", keyCode: 27 });
        await waitClosed();
    });

    it.each([
        ["給家長", "/parents"],
        ["單字島", "/word-island"],
        ["免費試一課", "/try"],
        ["登入", "/login"]
    ])("drawer link %s closes the drawer and then navigates to %s", async (label, destination) => {
        renderNavbar();
        await openMenu();
        fireEvent.click(within(offcanvas()).getByRole("link", { name: new RegExp(label) }));
        await waitClosed();
        await waitFor(() => expect(path()).toBe(destination));
        await waitFor(() => expect(document.body).not.toHaveClass("modal-open"));
    });

    it.each([["功能特色", "#features"], ["學習方式", "#learning"], ["常見問題", "#faq"]])("in-page link %s closes the drawer", async (label, hash) => {
        renderNavbar();
        await openMenu();
        const link = within(offcanvas()).getByRole("link", { name: new RegExp(label) });
        expect(link).toHaveAttribute("href", hash);
        fireEvent.click(link);
        await waitClosed();
        expect(path()).toBe("/");
    });

    it("quick 登入 next to the hamburger navigates", () => {
        renderNavbar();
        fireEvent.click(document.querySelector(".showcase-navbar-quick-login"));
        expect(path()).toBe("/login");
    });

    it("brand goes home", () => {
        renderNavbar(["/parents"]);
        fireEvent.click(document.querySelector(".showcase-navbar-brand"));
        expect(path()).toBe("/");
    });

    it("rapid toggling ends in a consistent state", async () => {
        renderNavbar();
        for (let index = 0; index < 4; index += 1) {
            fireEvent.click(screen.getByRole("button", { name: /導覽選單/, hidden: true }));
        }
        await waitClosed();
        await openMenu();
    });

    it("keyboard Enter / Space on the toggle opens the drawer", async () => {
        const user = userEvent.setup();
        renderNavbar();
        screen.getByRole("button", { name: "開啟導覽選單" }).focus();
        await user.keyboard("{Enter}");
        await waitFor(() => expect(isOpen()).toBe(true));
        await user.keyboard("{Escape}");
        await waitClosed();
        screen.getByRole("button", { name: "開啟導覽選單" }).focus();
        await user.keyboard(" ");
        await waitFor(() => expect(isOpen()).toBe(true));
    });
});

describe("ShowcaseNavbar background scroll lock (phone)", () => {
    it("regression: opening the public menu pins the page behind it so it cannot scroll, and releases it on close", async () => {
        renderNavbar();
        await openMenu();
        expect(offcanvas()).toHaveClass("ae-scroll-guarded-offcanvas");
        await waitFor(() => expect(document.body.style.position).toBe("fixed"));
        expect(document.body).toHaveClass("ae-offcanvas-scroll-locked");
        fireEvent.click(within(offcanvas()).getByRole("button", { name: /close/i }));
        await waitClosed();
        await waitFor(() => expect(document.body.style.position).toBe(""));
        expect(document.body).not.toHaveClass("ae-offcanvas-scroll-locked");
    });
});
