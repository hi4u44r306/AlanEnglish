import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ForgotPassword from "./ForgotPassword";
import { sendBrandedPasswordResetEmail } from "../../services/authEmailService";
import { requestGuardianPasswordReset } from "../../services/academyStudentService";

jest.mock("../../services/authEmailService", () => ({ sendBrandedPasswordResetEmail: jest.fn() }));
jest.mock("../../services/academyStudentService", () => ({ requestGuardianPasswordReset: jest.fn() }));
jest.mock("../fragment/RecoveryCodeCardHint", () => () => <p>復原碼提示</p>);
jest.mock("../fragment/BackButton", () => ({ ariaLabel }) => <button type="button" aria-label={ariaLabel}>返回</button>);

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const renderPage = () => render(
    <MemoryRouter initialEntries={["/forgot-password"]}>
        <Routes>
            <Route path="/forgot-password" element={<ForgotPassword />} />
            <Route path="/academy/recover" element={<h1>復原碼頁</h1>} />
            <Route path="/login" element={<h1>登入頁</h1>} />
        </Routes>
    </MemoryRouter>
);

const guardianInput = () => screen.getByLabelText("登入帳號");
const guardianButton = () => screen.getByRole("button", { name: /寄送到家長 Email|寄送中/ });

const openStaffMode = () => fireEvent.click(screen.getByRole("button", { name: "老師／管理員（Email 帳號）" }));
const staffInput = () => screen.getByLabelText(/註冊 Email/);
const staffButton = () => screen.getByRole("button", { name: /寄送密碼重設信|寄送中/ });

describe("ForgotPassword 家長 Email 重設", () => {
    beforeEach(() => jest.clearAllMocks());

    it("rejects an invalid username without calling the service", () => {
        renderPage();
        fireEvent.change(guardianInput(), { target: { value: "1bad" } });
        fireEvent.submit(guardianButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("請輸入登入卡上的帳號");
        expect(requestGuardianPasswordReset).not.toHaveBeenCalled();
    });

    it("shows loading, sends ONE request on double click, then shows the server message", async () => {
        const pending = deferred();
        requestGuardianPasswordReset.mockReturnValue(pending.promise);
        renderPage();
        fireEvent.change(guardianInput(), { target: { value: " XiaoMing " } });
        fireEvent.click(guardianButton());
        fireEvent.click(guardianButton());
        expect(guardianButton()).toBeDisabled();
        expect(guardianButton()).toHaveTextContent("寄送中…");
        expect(requestGuardianPasswordReset).toHaveBeenCalledTimes(1);
        expect(requestGuardianPasswordReset).toHaveBeenCalledWith("xiaoming");
        await act(async () => pending.resolve({ message: "已寄出（測試）" }));
        expect(screen.getByRole("status")).toHaveTextContent("已寄出（測試）");
    });

    it("re-enables the button and shows an error when the request rejects", async () => {
        requestGuardianPasswordReset.mockRejectedValue(new Error("網路錯誤（測試）"));
        renderPage();
        fireEvent.change(guardianInput(), { target: { value: "xiaoming" } });
        fireEvent.click(guardianButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("網路錯誤（測試）");
        expect(guardianButton()).toBeEnabled();
        expect(guardianButton()).toHaveTextContent("寄送到家長 Email");
    });

    it("falls back to a default error text when the error has no message", async () => {
        requestGuardianPasswordReset.mockRejectedValue({});
        renderPage();
        fireEvent.change(guardianInput(), { target: { value: "xiaoming" } });
        fireEvent.click(guardianButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("目前無法寄送");
    });

    it("typing after an error clears the error", async () => {
        requestGuardianPasswordReset.mockRejectedValue(new Error("錯誤"));
        renderPage();
        fireEvent.change(guardianInput(), { target: { value: "xiaoming" } });
        fireEvent.click(guardianButton());
        await screen.findByRole("alert");
        fireEvent.change(guardianInput(), { target: { value: "xiaoming2" } });
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    it("the recovery-code link navigates", () => {
        renderPage();
        fireEvent.click(screen.getByRole("link", { name: "使用復原碼" }));
        expect(screen.getByRole("heading", { name: "復原碼頁" })).toBeInTheDocument();
    });

    it("unmounting while the request is pending does not crash", async () => {
        const pending = deferred();
        requestGuardianPasswordReset.mockReturnValue(pending.promise);
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const { unmount } = renderPage();
        fireEvent.change(guardianInput(), { target: { value: "xiaoming" } });
        fireEvent.click(guardianButton());
        unmount();
        await act(async () => pending.resolve({ message: "ok" }));
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });
});

describe("ForgotPassword 老師／管理員 Email 重設", () => {
    beforeEach(() => jest.clearAllMocks());

    it("staff toggle button switches mode and back button returns", () => {
        renderPage();
        openStaffMode();
        expect(staffInput()).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "回到學生的忘記密碼" }));
        expect(guardianInput()).toBeInTheDocument();
    });

    it("rejects a reserved/invalid email", () => {
        renderPage();
        openStaffMode();
        fireEvent.change(staffInput(), { target: { value: "teacher@example.com" } });
        fireEvent.submit(staffButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("請使用本人或家長可以正常收信的 Email");
        expect(sendBrandedPasswordResetEmail).not.toHaveBeenCalled();
    });

    it("empty email shows a message", () => {
        renderPage();
        openStaffMode();
        fireEvent.submit(staffButton().closest("form"));
        expect(screen.getByRole("alert")).toBeInTheDocument();
    });

    it("sends once on double click, shows sent screen, and can re-enter", async () => {
        const pending = deferred();
        sendBrandedPasswordResetEmail.mockReturnValue(pending.promise);
        renderPage();
        openStaffMode();
        fireEvent.change(staffInput(), { target: { value: " Teacher@School-Fake.tw " } });
        fireEvent.click(staffButton());
        fireEvent.click(staffButton());
        expect(staffButton()).toBeDisabled();
        expect(staffButton()).toHaveTextContent("寄送中…");
        expect(sendBrandedPasswordResetEmail).toHaveBeenCalledTimes(1);
        expect(sendBrandedPasswordResetEmail).toHaveBeenCalledWith("teacher@school-fake.tw");
        await act(async () => pending.resolve());
        expect(screen.getByText("teacher@school-fake.tw")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "重新輸入 Email" }));
        expect(staffButton()).toBeEnabled();
    });

    it.each([
        ["auth/too-many-requests", "寄送次數過多"],
        ["auth/network-request-failed", "網路連線失敗"],
        ["other", "目前無法寄送重設信"]
    ])("maps %s to a readable error and re-enables", async (code, text) => {
        sendBrandedPasswordResetEmail.mockRejectedValue({ code });
        renderPage();
        openStaffMode();
        fireEvent.change(staffInput(), { target: { value: "teacher@school-fake.tw" } });
        fireEvent.click(staffButton());
        expect(await screen.findByRole("alert")).toHaveTextContent(text);
        await waitFor(() => expect(staffButton()).toBeEnabled());
    });
});
