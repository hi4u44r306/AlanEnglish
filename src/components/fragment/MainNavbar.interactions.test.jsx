import { clearStudentPageCache } from "../../services/studentPageCache";
import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation, useNavigate } from "react-router-dom";
import MainNavbar from "./MainNavbar";
import { APP_ROUTER_FUTURE } from "../../app/routerFuture";
import { useAuth } from "../../auth/AuthContext";
import { getAccessibleCatalog } from "../../services/contentAccessService";
import { getGamificationSummary } from "../../services/gamificationService";
import { getStudentNotifications, markStudentNotificationRead } from "../../services/membershipService";

// Interaction coverage with the REAL react-bootstrap Offcanvas, so X / backdrop / Escape / exit
// callbacks (used to finish deferred navigation) behave as in the browser.
jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/contentAccessService", () => ({ getAccessibleCatalog: jest.fn() }));
jest.mock("../../services/gamificationService", () => ({ getGamificationSummary: jest.fn() }));
jest.mock("../../services/membershipService", () => ({ getStudentNotifications: jest.fn(), markStudentNotificationRead: jest.fn() }));
jest.mock("../../services/reviewService", () => ({ prefetchReviewDashboard: jest.fn() }));
jest.mock("../../hooks/useStudentWarmup", () => () => {});
jest.mock("../../theme/ThemeSelect", () => () => <select aria-label="外觀主題"><option>預設</option></select>);
jest.mock("../../utils/adventureAssetWarmup", () => ({ warmAdventureAssets: jest.fn() }));

const LocationProbe = () => {
    const location = useLocation();
    return <output aria-label="目前路徑">{location.pathname}</output>;
};
const BackButton = () => {
    const navigate = useNavigate();
    return <button type="button" onClick={() => navigate(-1)}>瀏覽器上一頁</button>;
};

const membershipFor = learnerType => ({
    academy_student: { is_active: true, effective_access: { plan_codes: ["academy_internal"], features: { assignments: true, ai_materials: false } } },
    textbook_customer: { is_active: true, effective_access: { plan_codes: ["workbook_platform_access"], features: { assignments: false } } },
    trial_user: { is_active: true, effective_access: { plan_codes: ["trial"], features: {} } }
}[learnerType]);

const setUser = (role, extra = {}) => {
    const logout = jest.fn().mockResolvedValue(undefined);
    useAuth.mockReturnValue({
        firebaseUser: { uid: `${role}-uid` },
        role,
        isAuthenticated: true,
        logout,
        studentProfile: role === "student"
            ? { name: "小明", class: "E1", learner_type: "academy_student", membership: membershipFor("academy_student"), ...extra }
            : { name: role === "admin" ? "管理員" : "老師", ...extra }
    });
    return logout;
};

const renderNavbar = (initialEntries = ["/teacher/dashboard"]) => render(
    <MemoryRouter initialEntries={initialEntries} initialIndex={initialEntries.length - 1} future={APP_ROUTER_FUTURE}>
        <MainNavbar />
        <LocationProbe />
        <BackButton />
    </MemoryRouter>
);

const path = () => screen.getByLabelText("目前路徑").textContent;
const drawer = () => document.getElementById("main-navigation-drawer");
const openDrawer = async () => {
    fireEvent.click(screen.getByRole("button", { name: "開啟全部功能選單" }));
    await waitFor(() => expect(drawer()).toHaveClass("show"));
    return drawer();
};
const waitForDrawerGone = () => waitFor(() => expect(drawer()).toBeNull());
const isLocked = () => document.body.classList.contains("modal-open");

beforeEach(() => {
    clearStudentPageCache();
    jest.clearAllMocks();
    localStorage.clear();
    window.matchMedia = query => ({
        matches: false, media: query, onchange: null,
        addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false
    });
    getAccessibleCatalog.mockResolvedValue({
        categories: [{ id: "wb", name: "習作本", books: [{ id: "w1", code: "Workbook_1", name: "Workbook 1", locked: false }] }]
    });
    getGamificationSummary.mockResolvedValue({ balance: { level: 1, total_xp: 0, next_level_xp: 100 } });
    getStudentNotifications.mockResolvedValue({ notifications: [] });
    markStudentNotificationRead.mockResolvedValue({ success: true });
});

afterEach(() => {
    document.body.removeAttribute("style");
    document.body.className = "";
});

describe("MainNavbar staff drawer open / close", () => {
    beforeEach(() => setUser("teacher"));

    it("hamburger opens the drawer, X closes it", async () => {
        renderNavbar();
        const toggle = screen.getByRole("button", { name: "開啟全部功能選單" });
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        await openDrawer();
        expect(toggle).toHaveAttribute("aria-expanded", "true");
        expect(isLocked()).toBe(true);
        fireEvent.click(within(drawer()).getByRole("button", { name: "Close" }));
        await waitForDrawerGone();
        expect(toggle).toHaveAttribute("aria-expanded", "false");
        expect(isLocked()).toBe(false);
    });

    it("backdrop click closes the drawer", async () => {
        renderNavbar();
        await openDrawer();
        fireEvent.click(document.querySelector(".offcanvas-backdrop"));
        await waitForDrawerGone();
        expect(isLocked()).toBe(false);
    });

    it("Escape closes the drawer", async () => {
        renderNavbar();
        await openDrawer();
        fireEvent.keyDown(document, { key: "Escape", code: "Escape", keyCode: 27 });
        await waitForDrawerGone();
    });

    it("browser back closes the drawer", async () => {
        renderNavbar(["/teacher/assignments", "/teacher/dashboard"]);
        await openDrawer();
        fireEvent.click(screen.getByRole("button", { name: "瀏覽器上一頁", hidden: true }));
        expect(path()).toBe("/teacher/assignments");
        await waitForDrawerGone();
        expect(isLocked()).toBe(false);
    });

    it("rapid open / close ends closed and unlocked, then still opens again", async () => {
        renderNavbar();
        for (let index = 0; index < 5; index += 1) {
            fireEvent.click(screen.getByRole("button", { name: "開啟全部功能選單" }));
            fireEvent.keyDown(document, { key: "Escape", code: "Escape", keyCode: 27 });
        }
        await waitForDrawerGone();
        expect(isLocked()).toBe(false);
        await openDrawer();
    });

    it("unmounting while the drawer is open releases the body lock", async () => {
        const view = renderNavbar();
        await openDrawer();
        expect(isLocked()).toBe(true);
        view.unmount();
        expect(isLocked()).toBe(false);
        expect(document.querySelector(".offcanvas-backdrop")).toBeNull();
    });

    it("hamburger responds to Enter and Space", async () => {
        const user = userEvent.setup();
        renderNavbar();
        screen.getByRole("button", { name: "開啟全部功能選單" }).focus();
        await user.keyboard("{Enter}");
        await waitFor(() => expect(drawer()).toHaveClass("show"));
        await user.keyboard("{Escape}");
        await waitForDrawerGone();
        screen.getByRole("button", { name: "開啟全部功能選單" }).focus();
        await user.keyboard(" ");
        await waitFor(() => expect(drawer()).toHaveClass("show"));
    });
});

describe("MainNavbar staff destinations", () => {
    const teacherDrawerLinks = [
        ["管理首頁", "/teacher/dashboard"],
        ["帳號管理", "/teacher/accounts"],
        ["建立單一學生", "/teacher/accounts/create"],
        ["每週學習報告", "/teacher/reports"],
        ["發布與查看作業", "/teacher/assignments"],
        ["點名與補課", "/teacher/attendance"],
        ["單字島進度", "/teacher/word-island"],
        ["音檔管理", "/teacher/music/manage"],
        ["班級教材設定", "/teacher/class-materials"],
        ["帳號與密碼", "/account/security"],
        ["聯絡客服", "/support"],
        ["關於 AE", "/showcase"]
    ];

    it.each(teacherDrawerLinks)("teacher drawer: %s navigates to %s and closes", async (label, destination) => {
        setUser("teacher");
        renderNavbar(["/teacher/somewhere"]);
        const menu = await openDrawer();
        fireEvent.click(within(menu).getAllByRole("link", { name: label })[0]);
        await waitFor(() => expect(path()).toBe(destination));
        await waitForDrawerGone();
        expect(isLocked()).toBe(false);
    });

    const adminOnly = [
        ["新增教師／管理員", "/admin/accounts/create-staff"],
        ["CSV 批次建立", "/admin/accounts/import"],
        ["在校／離校管理", "/admin/student-lifecycle"],
        ["教材導覽管理", "/admin/catalog"],
        ["口說題庫", "/admin/speaking-content"],
        ["會員與啟用碼", "/admin/membership"],
        ["客服案件", "/admin/support"],
        ["網站成本", "/admin/api-usage"]
    ];

    it.each(adminOnly)("admin drawer: %s navigates to %s", async (label, destination) => {
        setUser("admin");
        renderNavbar(["/admin/somewhere"]);
        const menu = await openDrawer();
        fireEvent.click(within(menu).getByRole("link", { name: label }));
        await waitFor(() => expect(path()).toBe(destination));
        await waitForDrawerGone();
    });

    it("teacher never sees admin-only entries", async () => {
        setUser("teacher");
        renderNavbar();
        const menu = await openDrawer();
        adminOnly.forEach(([label]) => expect(within(menu).queryByRole("link", { name: label })).not.toBeInTheDocument());
    });

    it("admin uses admin paths for accounts, reports and class materials", async () => {
        setUser("admin");
        renderNavbar(["/admin/dashboard"]);
        const menu = await openDrawer();
        expect(within(menu).getByRole("link", { name: "帳號管理" })).toHaveAttribute("href", "/admin/accounts");
        expect(within(menu).getByRole("link", { name: "每週學習報告" })).toHaveAttribute("href", "/admin/reports");
        expect(within(menu).getByRole("link", { name: "班級教材設定" })).toHaveAttribute("href", "/admin/class-materials");
        expect(within(menu).getByRole("link", { name: "管理首頁" })).toHaveAttribute("href", "/admin/dashboard");
    });

    it("drawer 使用教學 closes the drawer and opens the tour", async () => {
        setUser("teacher");
        const listener = jest.fn();
        window.addEventListener("ae:open-tour", listener);
        renderNavbar();
        const menu = await openDrawer();
        fireEvent.click(within(menu).getByRole("button", { name: "使用教學" }));
        await waitForDrawerGone();
        await waitFor(() => expect(listener).toHaveBeenCalledTimes(1), { timeout: 1000 });
        window.removeEventListener("ae:open-tour", listener);
    });

    it("desktop 使用教學 opens the tour", async () => {
        setUser("admin");
        const listener = jest.fn();
        window.addEventListener("ae:open-tour", listener);
        renderNavbar(["/admin/dashboard"]);
        fireEvent.click(screen.getByRole("button", { name: "使用教學" }));
        await waitFor(() => expect(listener).toHaveBeenCalledTimes(1), { timeout: 1000 });
        window.removeEventListener("ae:open-tour", listener);
    });

    it("drawer 登出 logs out and goes to the public home page", async () => {
        const logout = setUser("teacher");
        renderNavbar();
        const menu = await openDrawer();
        fireEvent.click(within(menu).getByRole("button", { name: "登出" }));
        await waitFor(() => expect(logout).toHaveBeenCalledTimes(1));
        await waitFor(() => expect(path()).toBe("/"));
    });

    it("a failed logout stays on the page and re-enables the button", async () => {
        const logout = setUser("teacher");
        logout.mockRejectedValueOnce(new Error("network"));
        const consoleError = jest.spyOn(console, "error").mockImplementation(() => {});
        renderNavbar();
        const menu = await openDrawer();
        fireEvent.click(within(menu).getByRole("button", { name: "登出" }));
        await waitFor(() => expect(consoleError).toHaveBeenCalled());
        expect(path()).toBe("/teacher/dashboard");
        consoleError.mockRestore();
    });

    it.each([
        ["作業", "/teacher/assignments"],
        ["點名", "/teacher/attendance"],
        ["單字島進度", "/teacher/word-island"],
        ["管理首頁", "/teacher/dashboard"]
    ])("teacher desktop link %s navigates to %s", (label, destination) => {
        setUser("teacher");
        renderNavbar(["/teacher/elsewhere"]);
        const desktop = document.querySelector(".ae-desktop-nav");
        fireEvent.click(within(desktop).getByRole("link", { name: label }));
        expect(path()).toBe(destination);
    });

    it("teacher desktop 學生 dropdown opens and its items navigate", async () => {
        setUser("teacher");
        renderNavbar(["/teacher/elsewhere"]);
        fireEvent.click(screen.getByRole("button", { name: "學生" }));
        fireEvent.click(await screen.findByRole("link", { name: "建立單一學生" }));
        expect(path()).toBe("/teacher/accounts/create");
    });

    it("admin desktop 設定 dropdown items navigate", async () => {
        setUser("admin");
        renderNavbar(["/admin/dashboard"]);
        fireEvent.click(screen.getByRole("button", { name: "設定" }));
        fireEvent.click(await screen.findByRole("link", { name: "網站成本" }));
        expect(path()).toBe("/admin/api-usage");
    });

    it("desktop 教材 dropdown: opens, drills into a category, picks a book, and closes", async () => {
        setUser("teacher");
        renderNavbar(["/teacher/dashboard"]);
        const trigger = screen.getByRole("button", { name: "教材" });
        fireEvent.click(trigger);
        fireEvent.click(await screen.findByRole("button", { name: "開啟習作本，1 本教材" }));
        fireEvent.click(screen.getByRole("link", { name: /Workbook 1/ }));
        expect(path()).toBe("/student/books/Workbook_1");
        await waitFor(() => expect(trigger).toHaveAttribute("aria-expanded", "false"));
    });

    it("desktop user menu: 帳號與密碼 navigates and 登出 logs out", async () => {
        const logout = setUser("teacher");
        renderNavbar(["/teacher/dashboard"]);
        const userToggle = screen.getByRole("button", { name: /老師/ });
        fireEvent.click(userToggle);
        fireEvent.click(await screen.findByRole("link", { name: "帳號與密碼" }));
        expect(path()).toBe("/account/security");
        fireEvent.click(userToggle);
        fireEvent.click(await screen.findByRole("button", { name: "登出" }));
        await waitFor(() => expect(logout).toHaveBeenCalled());
    });
});

describe("MainNavbar per role / learner type", () => {
    it.each([
        ["academy_student", 2],
        ["textbook_customer", 0],
        ["trial_user", 0]
    ])("student %s sees %i 作業 links (only enrolled class students get homework)", (learnerType, count) => {
        setUser("student", { learner_type: learnerType, membership: membershipFor(learnerType) });
        renderNavbar(["/student/dashboard"]);
        expect(screen.queryAllByRole("link", { name: "作業" })).toHaveLength(count);
        expect(screen.queryByRole("link", { name: "發布作業" })).not.toBeInTheDocument();
    });

    it("students never get the staff-only entries", () => {
        setUser("student");
        renderNavbar(["/student/dashboard"]);
        ["帳號管理", "點名", "音檔管理", "會員與啟用碼"].forEach(label => expect(screen.queryByRole("link", { name: label })).not.toBeInTheDocument());
    });

    it("known issue check: the retired 好友與戰績 item is not reachable for students (the student shell replaces the desktop user menu)", async () => {
        setUser("student");
        renderNavbar(["/student/dashboard"]);
        fireEvent.click(screen.getByRole("button", { name: "開啟設定" }));
        await waitFor(() => expect(document.getElementById("student-navigation-drawer")).toHaveClass("show"));
        expect(screen.queryByText("好友與戰績")).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /好友/ })).not.toBeInTheDocument();
    });

    it.each(["teacher", "admin"])("%s sees the staff 作業 entries and their desktop + drawer links work", async role => {
        setUser(role);
        renderNavbar([`/${role}/dashboard`]);
        const desktop = document.querySelector(".ae-desktop-nav");
        expect(within(desktop).getByRole("link", { name: "作業" })).toHaveAttribute("href", "/teacher/assignments");
        const menu = await openDrawer();
        expect(within(menu).getByRole("link", { name: "發布與查看作業" })).toHaveAttribute("href", "/teacher/assignments");
    });

    it("an unauthenticated visitor still gets a working hamburger with 聯絡客服 and 關於 AE", async () => {
        useAuth.mockReturnValue({ firebaseUser: null, role: null, isAuthenticated: false, logout: jest.fn(), studentProfile: null });
        renderNavbar(["/support"]);
        const menu = await openDrawer();
        expect(within(menu).queryByRole("button", { name: "登出" })).not.toBeInTheDocument();
        fireEvent.click(within(menu).getByRole("link", { name: "關於 AE" }));
        await waitFor(() => expect(path()).toBe("/showcase"));
        await waitForDrawerGone();
        act(() => {});
    });
});
