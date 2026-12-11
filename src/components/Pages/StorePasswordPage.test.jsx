import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { toast } from "react-toastify";
import StorePasswordPage from "./StorePasswordPage";

const mockReset = jest.fn();
const mockUpdate = jest.fn();
const mockSignOut = jest.fn();

jest.mock("../../store/storeSupabase", () => ({
    storeSupabase: {
        auth: {
            resetPasswordForEmail: (...args) => mockReset(...args),
            updateUser: (...args) => mockUpdate(...args),
            signOut: (...args) => mockSignOut(...args)
        }
    }
}));
jest.mock("./StoreHeader", () => () => <header>教材商城</header>);
jest.mock("react-toastify", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const deferred = () => {
    let resolve;
    const promise = new Promise(res => { resolve = res; });
    return { promise, resolve };
};

const renderPage = (update = false) => render(
    <MemoryRouter initialEntries={["/shop/password"]}>
        <Routes>
            <Route path="/shop/password" element={<StorePasswordPage update={update} />} />
            <Route path="/shop/login" element={<h1>商城登入</h1>} />
        </Routes>
    </MemoryRouter>
);

describe("StorePasswordPage 忘記密碼", () => {
    beforeEach(() => jest.clearAllMocks());
    const button = () => screen.getByRole("button", { name: /寄送商城重設信|處理中/ });

    it("double click sends ONE reset email, shows busy, and success toast", async () => {
        const pending = deferred();
        mockReset.mockReturnValue(pending.promise);
        renderPage();
        fireEvent.change(screen.getByLabelText("商城帳號 Email"), { target: { value: " Buyer@School-Fake.tw " } });
        fireEvent.click(button());
        fireEvent.click(button());
        expect(button()).toBeDisabled();
        expect(button()).toHaveTextContent("處理中…");
        expect(mockReset).toHaveBeenCalledTimes(1);
        expect(mockReset.mock.calls[0][0]).toBe("buyer@school-fake.tw");
        await act(async () => pending.resolve({ error: null }));
        expect(toast.success).toHaveBeenCalledWith("若此 Email 有商城帳號，重設信已寄出");
        expect(button()).toBeEnabled();
    });

    it("supabase error shows error toast and re-enables", async () => {
        mockReset.mockResolvedValue({ error: new Error("rate limited (fake)") });
        renderPage();
        fireEvent.change(screen.getByLabelText("商城帳號 Email"), { target: { value: "buyer@school-fake.tw" } });
        fireEvent.click(button());
        await act(async () => {});
        expect(toast.error).toHaveBeenCalledWith("rate limited (fake)");
        expect(button()).toBeEnabled();
    });

    it("network rejection shows error toast and re-enables", async () => {
        mockReset.mockRejectedValue(new Error("Failed to fetch"));
        renderPage();
        fireEvent.change(screen.getByLabelText("商城帳號 Email"), { target: { value: "buyer@school-fake.tw" } });
        fireEvent.click(button());
        await act(async () => {});
        expect(toast.error).toHaveBeenCalledWith("Failed to fetch");
        expect(button()).toHaveTextContent("寄送商城重設信");
    });

    it("back link navigates to shop login", () => {
        renderPage();
        fireEvent.click(screen.getByRole("link", { name: "返回商城登入" }));
        expect(screen.getByRole("heading", { name: "商城登入" })).toBeInTheDocument();
    });
});

describe("StorePasswordPage 設定新密碼", () => {
    beforeEach(() => jest.clearAllMocks());
    const button = () => screen.getByRole("button", { name: /更新商城密碼|處理中/ });
    const fill = (a, b) => {
        fireEvent.change(screen.getByLabelText("新的商城密碼"), { target: { value: a } });
        fireEvent.change(screen.getByLabelText("再次輸入"), { target: { value: b } });
    };

    it("short password shows an error without calling supabase", async () => {
        renderPage(true);
        fill("short", "short");
        fireEvent.submit(button().closest("form"));
        await act(async () => {});
        expect(toast.error).toHaveBeenCalledWith("商城密碼至少需要 8 個字元");
        expect(mockUpdate).not.toHaveBeenCalled();
        expect(button()).toBeEnabled();
    });

    it("mismatch shows an error", async () => {
        renderPage(true);
        fill("fakepass123", "fakepass124");
        fireEvent.submit(button().closest("form"));
        await act(async () => {});
        expect(toast.error).toHaveBeenCalledWith("兩次輸入的商城密碼不一致");
    });

    it("success updates once, signs out, and navigates to login", async () => {
        mockUpdate.mockResolvedValue({ error: null });
        mockSignOut.mockResolvedValue({});
        renderPage(true);
        fill("fakepass123", "fakepass123");
        fireEvent.click(button());
        fireEvent.click(button());
        expect(await screen.findByRole("heading", { name: "商城登入" })).toBeInTheDocument();
        expect(mockUpdate).toHaveBeenCalledTimes(1);
        expect(mockUpdate).toHaveBeenCalledWith({ password: "fakepass123" });
        expect(mockSignOut).toHaveBeenCalled();
        expect(toast.success).toHaveBeenCalledWith("商城密碼已更新，請重新登入");
    });

    it("update error shows error toast and stays on page", async () => {
        mockUpdate.mockResolvedValue({ error: { message: "session expired (fake)" } });
        renderPage(true);
        fill("fakepass123", "fakepass123");
        fireEvent.click(button());
        await act(async () => {});
        expect(toast.error).toHaveBeenCalledWith("session expired (fake)");
        expect(mockSignOut).not.toHaveBeenCalled();
        expect(button()).toBeEnabled();
    });

    it("unmount while pending does not crash", async () => {
        const pending = deferred();
        mockUpdate.mockReturnValue(pending.promise);
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const { unmount } = renderPage(true);
        fill("fakepass123", "fakepass123");
        fireEvent.click(button());
        unmount();
        await act(async () => pending.resolve({ error: { message: "late" } }));
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });
});
