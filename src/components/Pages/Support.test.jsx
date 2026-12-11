import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import Support from "./Support";
import { useAuth } from "../../auth/AuthContext";
import { submitSupportTicket } from "../../services/supportService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/supportService", () => ({ submitSupportTicket: jest.fn() }));
jest.mock("../fragment/BackButton", () => ({ onClick, ariaLabel }) => <button type="button" aria-label={ariaLabel} onClick={onClick}>返回</button>);

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const renderPage = () => render(
    <MemoryRouter initialEntries={["/support"]}>
        <Routes>
            <Route path="/support" element={<Support />} />
            <Route path="/login" element={<h1>登入頁</h1>} />
            <Route path="/userinfo" element={<h1>我的首頁</h1>} />
        </Routes>
    </MemoryRouter>
);

const submitButton = () => screen.getByRole("button", { name: /送出客服案件|送出中/ });
const fillValid = () => {
    fireEvent.change(screen.getByLabelText("姓名"), { target: { value: "測試家長" } });
    fireEvent.change(screen.getByLabelText("可收信 Email"), { target: { value: "parent@school-fake.tw" } });
    fireEvent.change(screen.getByLabelText("主旨"), { target: { value: "收不到信" } });
    fireEvent.change(screen.getByLabelText("問題內容"), { target: { value: "我按了忘記密碼但是一直收不到信件" } });
};

describe("Support", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        useAuth.mockReturnValue({ firebaseUser: null, studentProfile: null });
    });

    it("prefills name/email from the signed-in user", () => {
        useAuth.mockReturnValue({ firebaseUser: { email: "student@school-fake.tw" }, studentProfile: { name: "小明" } });
        renderPage();
        expect(screen.getByLabelText("姓名")).toHaveValue("小明");
        expect(screen.getByLabelText("可收信 Email")).toHaveValue("student@school-fake.tw");
    });

    it("empty submit shows the email message and sends nothing", () => {
        renderPage();
        fireEvent.submit(submitButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("請使用本人或家長可以正常收信的 Email");
        expect(submitSupportTicket).not.toHaveBeenCalled();
    });

    it("too-short subject/message shows a message", () => {
        renderPage();
        fireEvent.change(screen.getByLabelText("可收信 Email"), { target: { value: "parent@school-fake.tw" } });
        fireEvent.change(screen.getByLabelText("主旨"), { target: { value: "a" } });
        fireEvent.change(screen.getByLabelText("問題內容"), { target: { value: "short" } });
        fireEvent.submit(submitButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("至少用 10 個字描述問題");
        expect(submitSupportTicket).not.toHaveBeenCalled();
    });

    it("double click sends ONE ticket, shows loading, then the success screen, and can report another", async () => {
        const pending = deferred();
        submitSupportTicket.mockReturnValue(pending.promise);
        renderPage();
        fillValid();
        fireEvent.click(submitButton());
        fireEvent.click(submitButton());
        expect(submitButton()).toBeDisabled();
        expect(submitButton()).toHaveTextContent("送出中…");
        expect(submitSupportTicket).toHaveBeenCalledTimes(1);
        await act(async () => pending.resolve({ ticket: { id: 42 } }));
        expect(screen.getByRole("heading", { name: "問題已送出" })).toBeInTheDocument();
        expect(screen.getByText("#42")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "回報另一個問題" }));
        expect(screen.getByLabelText("主旨")).toHaveValue("");
        expect(screen.getByLabelText("姓名")).toHaveValue("測試家長");
    });

    it("success screen link returns to login when signed out", async () => {
        submitSupportTicket.mockResolvedValue({ ticket: { id: 7 } });
        renderPage();
        fillValid();
        fireEvent.click(submitButton());
        fireEvent.click(await screen.findByRole("link", { name: "返回 Alan English" }));
        expect(screen.getByRole("heading", { name: "登入頁" })).toBeInTheDocument();
    });

    it("rejection shows the error and re-enables the button", async () => {
        submitSupportTicket.mockRejectedValue(new Error("網路錯誤（測試）"));
        renderPage();
        fillValid();
        fireEvent.click(submitButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("網路錯誤（測試）");
        expect(submitButton()).toBeEnabled();
        expect(submitButton()).toHaveTextContent("送出客服案件");
    });

    it("rejection without message falls back to default text", async () => {
        submitSupportTicket.mockRejectedValue({});
        renderPage();
        fillValid();
        fireEvent.click(submitButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("客服案件送出失敗");
    });

    it("back button goes to login when there is no history and user is signed out", () => {
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: "返回" }));
        expect(screen.getByRole("heading", { name: "登入頁" })).toBeInTheDocument();
    });

    it("back button goes to /userinfo for signed-in users without history", () => {
        useAuth.mockReturnValue({ firebaseUser: { email: "student@school-fake.tw" }, studentProfile: null });
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: "返回" }));
        expect(screen.getByRole("heading", { name: "我的首頁" })).toBeInTheDocument();
    });

    it("category select changes value", () => {
        renderPage();
        fireEvent.change(screen.getByLabelText("問題類別"), { target: { value: "payment" } });
        expect(screen.getByLabelText("問題類別")).toHaveValue("payment");
    });

    it("unmount while pending does not crash", async () => {
        const pending = deferred();
        submitSupportTicket.mockReturnValue(pending.promise);
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const { unmount } = renderPage();
        fillValid();
        fireEvent.click(submitButton());
        unmount();
        await act(async () => pending.reject(new Error("late")));
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });
});
