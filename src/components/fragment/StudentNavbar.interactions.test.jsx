import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import StudentNavbar from "./StudentNavbar";

// Interaction coverage: every button / link in the student navbar must do something observable.
// The real react-bootstrap Offcanvas is used so X, backdrop, Escape and the body scroll lock are real.
jest.mock("./StudentGrowthHeader", () => () => <div data-testid="growth-header" />);
jest.mock("../../hooks/useCachedStudentAvatarUrl", () => ({ useCachedStudentAvatarUrl: () => "" }));
jest.mock("../../utils/adventureAssetWarmup", () => ({ warmAdventureAssets: jest.fn() }));

const LocationProbe = () => {
    const location = useLocation();
    return <output aria-label="目前路徑">{location.pathname}</output>;
};

const HistoryControls = () => {
    const navigate = useNavigate();
    return (
        <>
            <button type="button" onClick={() => navigate(-1)}>瀏覽器上一頁</button>
            <button type="button" onClick={() => navigate("/student/books")}>程式換頁</button>
        </>
    );
};

const membershipFor = learnerType => {
    if (learnerType === "academy_student") {
        return { is_active: true, effective_access: { plan_codes: ["academy_internal"], features: { assignments: true } } };
    }
    if (learnerType === "textbook_customer") {
        return { is_active: true, effective_access: { plan_codes: ["workbook_platform_access"], features: { assignments: false } } };
    }
    return { is_active: true, effective_access: { plan_codes: ["trial"], features: {} } };
};

const baseProps = (overrides = {}) => ({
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
    profile: { name: "小明", learner_type: "academy_student", membership: membershipFor("academy_student") },
    scrolled: false,
    ...overrides
});

const renderNavbar = (overrides = {}, initialEntries = ["/student/dashboard"]) => {
    const props = baseProps(overrides);
    const view = render(
        <MemoryRouter initialEntries={initialEntries} initialIndex={initialEntries.length - 1}>
            <StudentNavbar {...props} />
            <LocationProbe />
            <HistoryControls />
            <Routes><Route path="*" element={null} /></Routes>
        </MemoryRouter>
    );
    return { ...view, props };
};

const path = () => screen.getByLabelText("目前路徑").textContent;
const drawer = () => document.getElementById("student-navigation-drawer");
const openMenu = () => fireEvent.click(screen.getByRole("button", { name: "開啟功能選單" }));
const waitForDrawerOpen = () => waitFor(() => expect(drawer()).toHaveClass("show"));
const waitForDrawerGone = () => waitFor(() => expect(drawer()).toBeNull());

beforeEach(() => {
    window.matchMedia = query => ({
        matches: false, media: query, onchange: null,
        addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false
    });
});

afterEach(() => {
    document.body.removeAttribute("style");
    document.body.className = "";
});

describe("StudentNavbar drawer open / close", () => {
    it("opens from the mobile hamburger and closes with the X button", async () => {
        renderNavbar();
        const toggle = screen.getByRole("button", { name: "開啟功能選單" });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        openMenu();
        await waitForDrawerOpen();
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(within(drawer()).getByRole("link", { name: "個人資料" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "關閉選單" }));
        await waitForDrawerGone();
        expect(toggle).toHaveAttribute("aria-expanded", "false");
    });

    it("opens from the desktop name chip and from the desktop hamburger", async () => {
        renderNavbar();
        fireEvent.click(screen.getByRole("button", { name: "開啟設定" }));
        await waitForDrawerOpen();
        fireEvent.click(screen.getByRole("button", { name: "關閉選單" }));
        await waitForDrawerGone();

        fireEvent.click(screen.getByRole("button", { name: "開啟設定選單" }));
        await waitForDrawerOpen();
    });

    it("closes when the backdrop is clicked", async () => {
        renderNavbar();
        openMenu();
        await waitForDrawerOpen();
        const backdrop = document.querySelector(".offcanvas-backdrop");
        expect(backdrop).not.toBeNull();
        fireEvent.click(backdrop);
        await waitForDrawerGone();
    });

    it("closes when Escape is pressed", async () => {
        renderNavbar();
        openMenu();
        await waitForDrawerOpen();
        fireEvent.keyDown(document, { key: "Escape", code: "Escape", keyCode: 27 });
        await waitForDrawerGone();
    });

    it("closes when the browser goes back (history POP)", async () => {
        renderNavbar({}, ["/student/settings", "/student/dashboard"]);
        openMenu();
        await waitForDrawerOpen();
        // The drawer is portalled above the page; use the router directly like a native back gesture would.
        fireEvent.click(screen.getByRole("button", { name: "瀏覽器上一頁", hidden: true }));
        expect(path()).toBe("/student/settings");
        await waitForDrawerGone();
    });

    it("closes automatically when the route changes for any other reason", async () => {
        renderNavbar();
        openMenu();
        await waitForDrawerOpen();
        fireEvent.click(screen.getByRole("button", { name: "程式換頁", hidden: true }));
        expect(path()).toBe("/student/books");
        await waitForDrawerGone();
    });

    it("ends in the right state after rapid open / close toggling", async () => {
        renderNavbar();
        for (let index = 0; index < 4; index += 1) {
            openMenu();
            fireEvent.keyDown(document, { key: "Escape", code: "Escape", keyCode: 27 });
        }
        openMenu();
        await waitForDrawerOpen();
        expect(screen.getByRole("button", { name: "開啟功能選單" })).toHaveAttribute("aria-expanded", "true");
        expect(within(drawer()).getByRole("link", { name: "個人資料" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "關閉選單" }));
        openMenu();
        fireEvent.click(screen.getByRole("button", { name: "關閉選單" }));
        await waitForDrawerGone();
        expect(document.body).not.toHaveClass("modal-open");
    });

    it("opens with the keyboard (Enter and Space) on the hamburger", async () => {
        const user = userEvent.setup();
        renderNavbar();
        const toggle = screen.getByRole("button", { name: "開啟功能選單" });
        toggle.focus();
        await user.keyboard("{Enter}");
        await waitForDrawerOpen();
        await user.keyboard("{Escape}");
        await waitForDrawerGone();

        toggle.focus();
        await user.keyboard(" ");
        await waitForDrawerOpen();
    });

    it("opens the menu when another screen dispatches ae:open-student-menu, and routes materials / speaking requests to pages", async () => {
        renderNavbar();
        act(() => window.dispatchEvent(new CustomEvent("ae:open-student-menu", { detail: "materials" })));
        expect(path()).toBe("/student/books");
        act(() => window.dispatchEvent(new CustomEvent("ae:open-student-menu", { detail: "speaking" })));
        expect(path()).toBe("/student/speaking-challenges");
        expect(drawer()).toBeNull();
        act(() => window.dispatchEvent(new CustomEvent("ae:open-student-menu", { detail: "menu" })));
        await waitForDrawerOpen();
    });
});

describe("StudentNavbar body scroll lock", () => {
    // react-bootstrap's ModalManager marks <body> with .modal-open + data-rr-ui-modal-open and sets
    // overflow:hidden through cssText (jsdom drops that cssText append, so the marker is asserted here).
    const isLocked = () => document.body.classList.contains("modal-open") && document.body.hasAttribute("data-rr-ui-modal-open");

    it("locks body scrolling while the drawer is open and restores it after closing", async () => {
        renderNavbar();
        expect(isLocked()).toBe(false);
        openMenu();
        await waitForDrawerOpen();
        expect(isLocked()).toBe(true);
        fireEvent.click(screen.getByRole("button", { name: "關閉選單" }));
        await waitForDrawerGone();
        expect(isLocked()).toBe(false);
    });

    it("restores body scrolling when the navbar unmounts while the drawer is still open", async () => {
        const { unmount } = renderNavbar();
        openMenu();
        await waitForDrawerOpen();
        expect(isLocked()).toBe(true);
        unmount();
        expect(isLocked()).toBe(false);
        expect(document.querySelector(".offcanvas-backdrop")).toBeNull();
    });

    it("does not leave the body locked after rapid toggling", async () => {
        renderNavbar();
        for (let index = 0; index < 5; index += 1) {
            openMenu();
            fireEvent.click(screen.getByRole("button", { name: "關閉選單" }));
        }
        await waitForDrawerGone();
        expect(isLocked()).toBe(false);
    });
});

describe("StudentNavbar destinations", () => {
    it.each([
        ["個人資料", "/student/profile"],
        ["通知設定", "/student/notification-settings"],
        ["帳號與密碼", "/account/security"],
        ["會員與功能", "/student/membership"],
        ["聯絡客服", "/support"]
    ])("drawer link %s navigates to %s and closes the drawer", async (label, destination) => {
        renderNavbar();
        openMenu();
        await waitForDrawerOpen();
        fireEvent.click(within(drawer()).getByRole("link", { name: label }));
        expect(path()).toBe(destination);
        await waitForDrawerGone();
    });

    it("使用教學 closes the drawer and asks the shell to open the tour", async () => {
        const { props } = renderNavbar();
        openMenu();
        await waitForDrawerOpen();
        fireEvent.click(within(drawer()).getByRole("button", { name: "使用教學" }));
        expect(props.onOpenTour).toHaveBeenCalledTimes(1);
        await waitForDrawerGone();
    });

    it("登出 works from the drawer and from the desktop bar, and is disabled while logging out", async () => {
        const { props, rerender } = renderNavbar();
        fireEvent.click(screen.getByRole("button", { name: "登出" }));
        expect(props.onLogout).toHaveBeenCalledTimes(1);
        openMenu();
        await waitForDrawerOpen();
        fireEvent.click(within(drawer()).getByRole("button", { name: "登出" }));
        expect(props.onLogout).toHaveBeenCalledTimes(2);

        rerender(
            <MemoryRouter><StudentNavbar {...props} loggingOut /></MemoryRouter>
        );
        screen.getAllByRole("button", { name: "登出中...", hidden: true }).forEach(button => expect(button).toBeDisabled());
    });

    it.each([
        ["我的進度", "/student/settings"],
        ["作業", "/student/assignments"],
        ["教材", "/student/books"],
        ["大挑戰", "/student/challenges"]
    ])("desktop and bottom bar %s both navigate to %s", (label, destination) => {
        renderNavbar();
        const desktop = screen.getByRole("navigation", { name: "學生桌面導覽" });
        const bottom = screen.getByRole("navigation", { name: "學生主要導覽" });
        fireEvent.click(within(desktop).getByRole("link", { name: label }));
        expect(path()).toBe(destination);
        fireEvent.click(screen.getByRole("button", { name: "瀏覽器上一頁" }));
        expect(path()).toBe("/student/dashboard");
        fireEvent.click(within(bottom).getByRole("link", { name: label }));
        expect(path()).toBe(destination);
        expect(within(bottom).getByRole("link", { name: label })).toHaveAttribute("aria-current", "page");
    });

    it("mobile bell goes to the notifications page", () => {
        renderNavbar({ notifications: [{ id: 1, title: "t", body: "b", read_at: null }] });
        fireEvent.click(screen.getByRole("link", { name: "查看通知，目前有 1 則未讀" }));
        expect(path()).toBe("/student/notifications");
    });

    it("desktop notification dropdown opens, marks an item read, follows its link, and offers 查看全部通知", async () => {
        const notifications = [
            { id: 7, title: "新作業", body: "請完成", read_at: null, notification_type: "assignment" },
            { id: 8, title: "系統公告", body: "維護", read_at: null, notification_type: "system" }
        ];
        const { props } = renderNavbar({ notifications });
        const trigger = screen.getByLabelText("通知，目前有 2 則未讀").closest("a, button");
        fireEvent.click(trigger);
        const assignmentItem = await screen.findByRole("button", { name: /系統公告/ });
        fireEvent.click(assignmentItem);
        expect(props.onNotificationRead).toHaveBeenCalledWith(notifications[1]);
        expect(path()).toBe("/student/dashboard");

        fireEvent.click(trigger);
        fireEvent.click(await screen.findByRole("link", { name: /新作業/ }));
        expect(props.onNotificationRead).toHaveBeenCalledWith(notifications[0]);
        expect(path()).toBe("/student/assignments");

        fireEvent.click(trigger);
        fireEvent.click(await screen.findByRole("link", { name: "查看全部通知" }));
        expect(path()).toBe("/student/notifications");
    });
});

describe("StudentNavbar entries per learner type (作業 is for enrolled class students only)", () => {
    it.each([
        ["academy_student", true],
        ["textbook_customer", false],
        ["trial_user", false]
    ])("%s sees 作業: %s", (learnerType, expected) => {
        renderNavbar({ profile: { name: "學生", learner_type: learnerType, membership: membershipFor(learnerType) } });
        const homeworkLinks = screen.queryAllByRole("link", { name: "作業" });
        expect(homeworkLinks).toHaveLength(expected ? 2 : 0);
        ["我的進度", "教材", "大挑戰"].forEach(label => expect(screen.getAllByRole("link", { name: label })).toHaveLength(2));
    });

    it("an academy student whose membership expired loses the 作業 entry", () => {
        const membership = { ...membershipFor("academy_student"), is_active: false };
        renderNavbar({ profile: { name: "學生", learner_type: "academy_student", membership } });
        expect(screen.queryByRole("link", { name: "作業" })).not.toBeInTheDocument();
    });

    it.each(["textbook_customer", "trial_user"])("%s never gets a 作業 entry inside the settings drawer either", async learnerType => {
        renderNavbar({ profile: { name: "學生", learner_type: learnerType, membership: membershipFor(learnerType) } });
        openMenu();
        await waitForDrawerOpen();
        expect(within(drawer()).queryByText(/作業/)).not.toBeInTheDocument();
    });
});
