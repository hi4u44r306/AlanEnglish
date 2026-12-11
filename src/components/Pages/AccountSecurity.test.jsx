import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import AccountSecurity from "./AccountSecurity";
import { useAuth } from "../../auth/AuthContext";
import { EmailAuthProvider, reauthenticateWithCredential, updatePassword } from "firebase/auth";
import { markAcademyPasswordChanged } from "../../services/academyStudentService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("firebase/auth", () => ({
    EmailAuthProvider: { credential: jest.fn(() => ({ fake: "credential" })) },
    reauthenticateWithCredential: jest.fn(),
    updatePassword: jest.fn()
}));
jest.mock("../../services/academyStudentService", () => ({ markAcademyPasswordChanged: jest.fn() }));

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const fakeUser = { uid: "fake-uid", email: "teacher@school-fake.tw" };
const submitButton = () => screen.getByRole("button", { name: /更新密碼|更新中/ });
const fill = (current, next, confirm = next) => {
    fireEvent.change(screen.getByLabelText("目前密碼"), { target: { value: current } });
    fireEvent.change(screen.getByLabelText("新密碼"), { target: { value: next } });
    fireEvent.change(screen.getByLabelText("再次輸入新密碼"), { target: { value: confirm } });
};

describe("AccountSecurity", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        useAuth.mockReturnValue({ firebaseUser: fakeUser, role: "teacher", studentProfile: null });
        reauthenticateWithCredential.mockResolvedValue({});
        updatePassword.mockResolvedValue();
        markAcademyPasswordChanged.mockResolvedValue({});
    });

    it("show/hide password toggle changes the input type", () => {
        render(<AccountSecurity />);
        const toggle = screen.getByRole("button", { name: "顯示密碼" });
        expect(screen.getByLabelText("目前密碼")).toHaveAttribute("type", "password");
        fireEvent.click(toggle);
        expect(screen.getByLabelText("目前密碼")).toHaveAttribute("type", "text");
        expect(screen.getByRole("button", { name: "隱藏密碼" })).toHaveAttribute("aria-pressed", "true");
    });

    it("too-short password shows a message (staff min 8)", () => {
        render(<AccountSecurity />);
        fill("oldfake1", "short7c");
        fireEvent.submit(submitButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("至少需要 8 個字元");
        expect(updatePassword).not.toHaveBeenCalled();
    });

    it("academy PIN accounts accept 6 chars but not 5", () => {
        useAuth.mockReturnValue({ firebaseUser: fakeUser, role: "student", studentProfile: { authentication_method: "academy_username", login_username: "fakekid" } });
        render(<AccountSecurity />);
        expect(screen.getByLabelText("登入帳號")).toHaveValue("fakekid");
        fill("oldfake", "12345");
        fireEvent.submit(submitButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("至少需要 6 個字元");
    });

    it("mismatched confirmation shows a message", () => {
        render(<AccountSecurity />);
        fill("oldfake1", "newfake123", "newfake124");
        fireEvent.submit(submitButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("兩次輸入的新密碼不一致");
    });

    it("account without email cannot update", () => {
        useAuth.mockReturnValue({ firebaseUser: { uid: "x" }, role: "teacher", studentProfile: null });
        render(<AccountSecurity />);
        fill("oldfake1", "newfake123");
        fireEvent.submit(submitButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("無法更新登入資料");
    });

    it("double click updates ONCE, shows loading, then success and clears fields", async () => {
        const pending = deferred();
        reauthenticateWithCredential.mockReturnValue(pending.promise);
        render(<AccountSecurity />);
        fill("oldfake1", "newfake123");
        fireEvent.click(submitButton());
        fireEvent.click(submitButton());
        expect(submitButton()).toBeDisabled();
        expect(submitButton()).toHaveTextContent("更新中…");
        expect(reauthenticateWithCredential).toHaveBeenCalledTimes(1);
        expect(EmailAuthProvider.credential).toHaveBeenCalledWith("teacher@school-fake.tw", "oldfake1");
        await act(async () => pending.resolve({}));
        expect(updatePassword).toHaveBeenCalledWith(fakeUser, "newfake123");
        expect(screen.getByRole("status")).toHaveTextContent("密碼已更新");
        expect(screen.getByLabelText("目前密碼")).toHaveValue("");
        expect(submitButton()).toBeEnabled();
        expect(markAcademyPasswordChanged).not.toHaveBeenCalled();
    });

    it("students also sync academy password state; sync failure still shows success", async () => {
        useAuth.mockReturnValue({ firebaseUser: fakeUser, role: "student", studentProfile: null });
        markAcademyPasswordChanged.mockRejectedValue(new Error("sync fail"));
        const warnSpy = jest.spyOn(console, "warn").mockImplementation(() => {});
        render(<AccountSecurity />);
        fill("oldfake1", "newfake123");
        fireEvent.click(submitButton());
        expect(await screen.findByRole("status")).toHaveTextContent("密碼已更新");
        expect(markAcademyPasswordChanged).toHaveBeenCalledWith(fakeUser);
        warnSpy.mockRestore();
    });

    it.each([
        ["auth/wrong-password", "目前密碼不正確"],
        ["auth/invalid-credential", "目前密碼不正確"],
        ["auth/too-many-requests", "嘗試次數過多"]
    ])("maps %s and re-enables", async (code, text) => {
        reauthenticateWithCredential.mockRejectedValue({ code });
        render(<AccountSecurity />);
        fill("oldfake1", "newfake123");
        fireEvent.click(submitButton());
        expect(await screen.findByRole("alert")).toHaveTextContent(text);
        expect(submitButton()).toBeEnabled();
    });

    it("network rejection shows message and re-enables", async () => {
        updatePassword.mockRejectedValue(new Error("Network down (fake)"));
        render(<AccountSecurity />);
        fill("oldfake1", "newfake123");
        fireEvent.click(submitButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("Network down (fake)");
        expect(submitButton()).toHaveTextContent("更新密碼");
        expect(submitButton()).toBeEnabled();
    });

    it("unmount while pending does not crash", async () => {
        const pending = deferred();
        reauthenticateWithCredential.mockReturnValue(pending.promise);
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const { unmount } = render(<AccountSecurity />);
        fill("oldfake1", "newfake123");
        fireEvent.click(submitButton());
        unmount();
        await act(async () => pending.reject({ code: "auth/network-request-failed" }));
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });
});
