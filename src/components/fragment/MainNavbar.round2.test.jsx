import { clearStudentPageCache } from "../../services/studentPageCache";
import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import MainNavbar from "./MainNavbar";
import { APP_ROUTER_FUTURE } from "../../app/routerFuture";
import { useAuth } from "../../auth/AuthContext";
import { getAccessibleCatalog } from "../../services/contentAccessService";
import { getGamificationSummary } from "../../services/gamificationService";
import { getStudentNotifications } from "../../services/membershipService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/contentAccessService", () => ({ getAccessibleCatalog: jest.fn() }));
jest.mock("../../services/gamificationService", () => ({ getGamificationSummary: jest.fn() }));
jest.mock("../../services/membershipService", () => ({ getStudentNotifications: jest.fn(), markStudentNotificationRead: jest.fn() }));
jest.mock("../../services/reviewService", () => ({ prefetchReviewDashboard: jest.fn() }));
jest.mock("../../hooks/useStudentWarmup", () => () => {});
jest.mock("../../theme/ThemeSelect", () => () => <select aria-label="外觀主題"><option>預設</option></select>);
jest.mock("../../utils/adventureAssetWarmup", () => ({ warmAdventureAssets: jest.fn() }));

const membershipFor = learnerType => ({
    academy_student: { is_active: true, effective_access: { plan_codes: ["academy_internal"], features: { assignments: true } } },
    textbook_customer: { is_active: true, effective_access: { plan_codes: ["workbook_platform_access"], features: { assignments: false } } },
    trial_user: { is_active: true, effective_access: { plan_codes: ["trial"], features: {} } }
}[learnerType]);

const setUser = (role, learnerType = "academy_student") => {
    useAuth.mockReturnValue({
        firebaseUser: role ? { uid: `${role}-uid` } : null,
        role: role || null,
        isAuthenticated: Boolean(role),
        logout: jest.fn().mockResolvedValue(undefined),
        studentProfile: role === "student"
            ? { name: "小明", class: "E1", learner_type: learnerType, membership: membershipFor(learnerType) }
            : role ? { name: role === "admin" ? "管理員" : "老師" } : null
    });
};

const renderNavbar = path => render(
    <MemoryRouter initialEntries={[path]} future={APP_ROUTER_FUTURE}><MainNavbar /></MemoryRouter>
);
const drawer = () => document.getElementById("main-navigation-drawer");

beforeEach(() => {
    clearStudentPageCache();
    jest.clearAllMocks();
    localStorage.clear();
    window.matchMedia = query => ({
        matches: false, media: query, onchange: null,
        addListener: () => {}, removeListener: () => {}, addEventListener: () => {}, removeEventListener: () => {}, dispatchEvent: () => false
    });
    getAccessibleCatalog.mockResolvedValue({ categories: [] });
    getGamificationSummary.mockResolvedValue({ balance: { level: 1, total_xp: 0, next_level_xp: 100 } });
    getStudentNotifications.mockResolvedValue({ notifications: [] });
});

afterEach(() => {
    document.body.removeAttribute("style");
    document.body.className = "";
});

describe("regression: the dead 好友與戰績 menu item is gone for every role", () => {
    it.each(["teacher", "admin"])("regression: %s user menu has no 好友與戰績 / /student/friends link", async role => {
        setUser(role);
        renderNavbar(`/${role}/dashboard`);
        const userMenu = document.querySelector("#desktop-user-menu");
        expect(userMenu).not.toBeNull();
        fireEvent.click(userMenu);
        await waitFor(() => expect(screen.getByRole("button", { name: "登出" })).toBeInTheDocument());
        expect(screen.queryByText("好友與戰績")).not.toBeInTheDocument();
        expect(document.querySelector("a[href='/student/friends']")).toBeNull();
    });

    it.each(["academy_student", "textbook_customer", "trial_user"])("regression: student (%s) has no 好友與戰績 anywhere, including the settings drawer", async learnerType => {
        setUser("student", learnerType);
        renderNavbar("/student/settings");
        fireEvent.click(screen.getByRole("button", { name: "開啟設定" }));
        await waitFor(() => expect(document.getElementById("student-navigation-drawer")).toHaveClass("show"));
        expect(screen.queryByText("好友與戰績")).not.toBeInTheDocument();
        expect(document.querySelector("a[href='/student/friends']")).toBeNull();
    });

    it("regression: a signed-out visitor has no 好友與戰績 either", () => {
        setUser(null);
        renderNavbar("/links");
        expect(screen.queryByText("好友與戰績")).not.toBeInTheDocument();
    });
});

describe("regression: staff/visitor drawer close button has a Chinese accessible name", () => {
    it.each(["teacher", "admin"])("regression: %s drawer X is named 關閉選單", async role => {
        setUser(role);
        renderNavbar(`/${role}/dashboard`);
        fireEvent.click(screen.getByRole("button", { name: "開啟全部功能選單" }));
        await waitFor(() => expect(drawer()).toHaveClass("show"));
        expect(within(drawer()).queryByRole("button", { name: "Close" })).not.toBeInTheDocument();
        fireEvent.click(within(drawer()).getByRole("button", { name: "關閉選單" }));
        await waitFor(() => expect(drawer()).toBeNull());
    });
});

describe("makeup / 作業 entries stay academy-only in the navbar", () => {
    it.each(["textbook_customer", "trial_user"])("%s sees no 作業 or 補課 entry", learnerType => {
        setUser("student", learnerType);
        renderNavbar("/student/settings");
        expect(screen.queryByRole("link", { name: "作業" })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /補課/ })).not.toBeInTheDocument();
        expect(document.querySelector("a[href='/student/makeup']")).toBeNull();
    });
});
