import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes, useLocation } from "react-router-dom";
import StudentMakeup from "./StudentMakeup";
import { useAuth } from "../../auth/AuthContext";
import { completeMakeupItem, getStudentMakeups } from "../../services/attendanceService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/attendanceService", () => ({ completeMakeupItem: jest.fn(), getStudentMakeups: jest.fn() }));

const LocationProbe = () => {
    const location = useLocation();
    return <output aria-label="目前路徑">{location.pathname}</output>;
};
const path = () => screen.getByLabelText("目前路徑").textContent;

const profiles = {
    academy_student: { learner_type: "academy_student", membership: { is_active: true, effective_access: { plan_codes: ["academy_internal"], features: { assignments: true } } } },
    textbook_customer: { learner_type: "textbook_customer", membership: { is_active: true, effective_access: { plan_codes: ["workbook_platform_access"], features: { assignments: false } } } },
    trial_user: { learner_type: "trial_user", membership: { is_active: true, effective_access: { plan_codes: ["trial"], features: {} } } },
    // A withdrawn academy student keeps learner_type but the backend no longer grants homework.
    former_academy: { learner_type: "academy_student", membership: { is_active: true, effective_access: { plan_codes: ["member_basic"], features: { assignments: false } } } }
};

const homework = { id: 14, item_type: "assignment", title: "第 3 課作業", task_key: "a1", self_markable: true, done: false };

const renderAs = profileKey => {
    useAuth.mockReturnValue({ firebaseUser: { uid: "s1" }, studentProfile: profiles[profileKey] });
    getStudentMakeups.mockResolvedValue({ sessions: [{ id: 1, session_date: "2026-12-01", status: "absent", note: "", items: [homework] }] });
    return render(
        <MemoryRouter initialEntries={["/student/makeup"]}>
            <Routes>
                <Route path="/student/makeup" element={<StudentMakeup />} />
                <Route path="*" element={null} />
            </Routes>
            <LocationProbe />
        </MemoryRouter>
    );
};

beforeEach(() => {
    jest.clearAllMocks();
    completeMakeupItem.mockResolvedValue({ success: true });
});

describe("regression: /student/makeup is academy-only (AGENTS.md §7)", () => {
    it.each(["textbook_customer", "trial_user", "former_academy"])("regression: %s is sent to 我的進度 and never sees 作業 links or calls the makeup API", profileKey => {
        renderAs(profileKey);
        expect(path()).toBe("/student/settings");
        expect(screen.queryByRole("heading", { name: "補課" })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "回到作業" })).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /去寫這份作業/ })).not.toBeInTheDocument();
        expect(getStudentMakeups).not.toHaveBeenCalled();
    });

    it("an enrolled academy student still gets the page", async () => {
        renderAs("academy_student");
        expect(await screen.findByRole("heading", { name: "補課" })).toBeInTheDocument();
        expect(path()).toBe("/student/makeup");
        expect(getStudentMakeups).toHaveBeenCalledWith({ uid: "s1" });
    });
});

describe("regression: the makeup confirm dialog closes with Escape and backdrop click without saving", () => {
    const openConfirm = async () => {
        renderAs("academy_student");
        fireEvent.click(await screen.findByRole("button", { name: "我完成了" }));
        return screen.getByRole("alertdialog");
    };

    it("regression: Escape closes the confirm dialog and does not submit", async () => {
        await openConfirm();
        fireEvent.keyDown(document, { key: "Escape", code: "Escape", keyCode: 27 });
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        expect(completeMakeupItem).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "我完成了" })).toBeInTheDocument();
    });

    it("regression: clicking the backdrop closes the dialog, clicking inside the dialog does not", async () => {
        const dialog = await openConfirm();
        fireEvent.click(within(dialog).getByRole("heading"));
        expect(screen.getByRole("alertdialog")).toBeInTheDocument();

        fireEvent.click(document.querySelector(".attendance-confirm-backdrop"));
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        expect(completeMakeupItem).not.toHaveBeenCalled();
    });

    it("other keys do not close the dialog, and confirming still saves", async () => {
        const dialog = await openConfirm();
        fireEvent.keyDown(document, { key: "Enter" });
        expect(screen.getByRole("alertdialog")).toBeInTheDocument();
        fireEvent.click(within(dialog).getByRole("button", { name: "我完成了" }));
        await waitFor(() => expect(completeMakeupItem).toHaveBeenCalledWith({ uid: "s1" }, 14));
    });
});
