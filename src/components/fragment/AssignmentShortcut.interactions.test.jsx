import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, useLocation } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import AssignmentShortcut from "./AssignmentShortcut";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));

const LocationProbe = () => <output aria-label="目前路徑">{useLocation().pathname}</output>;

const renderShortcut = (auth, path = "/teacher/dashboard", props = {}) => {
    useAuth.mockReturnValue(auth);
    return render(
        <MemoryRouter initialEntries={[path]}>
            <AssignmentShortcut {...props} />
            <LocationProbe />
        </MemoryRouter>
    );
};

describe("AssignmentShortcut interactions", () => {
    it.each(["teacher", "admin"])("%s: 發布作業 navigates to the teacher assignments page and then hides itself", role => {
        renderShortcut({ isAuthenticated: true, role });
        fireEvent.click(screen.getByRole("link", { name: /發布作業/ }));
        expect(screen.getByLabelText("目前路徑")).toHaveTextContent("/teacher/assignments");
        expect(screen.queryByRole("link", { name: /發布作業/ })).not.toBeInTheDocument();
    });

    it.each([
        ["academy_student"],
        ["textbook_customer"],
        ["trial_user"]
    ])("student %s never gets a floating homework button", learnerType => {
        renderShortcut({ isAuthenticated: true, role: "student", studentProfile: { learner_type: learnerType } }, "/student/dashboard");
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it("signed-out visitors get nothing", () => {
        renderShortcut({ isAuthenticated: false, role: null });
        expect(screen.queryByRole("link")).not.toBeInTheDocument();
    });

    it("moves above the player when a player is visible", () => {
        renderShortcut({ isAuthenticated: true, role: "teacher" }, "/teacher/dashboard", { playerVisible: true, compactPlayer: true });
        expect(screen.getByRole("link", { name: /發布作業/ })).toHaveClass("assignment-shortcut", "with-player", "with-compact-player");
    });
});
