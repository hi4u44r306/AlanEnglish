import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import AdminCreateStaff from "./AdminCreateStaff";
import { useAuth } from "../../auth/AuthContext";
import { createAcademyStaffAccount } from "../../services/academyStudentService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/academyStudentService", () => ({ createAcademyStaffAccount: jest.fn() }));

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const fakeAdmin = { uid: "fake-admin" };
const fakeResult = {
    account: { class_codes: ["E1", "E3"] },
    credentials: {
        username: "fakeleo",
        activation_url: "https://fake.invalid/activate?t=FAKE",
        activation_expires_at: "2026-12-20T00:00:00Z",
        recovery_codes: ["FAKE-1111", "FAKE-2222"]
    }
};

const renderPage = () => render(<MemoryRouter><AdminCreateStaff /></MemoryRouter>);
const submitButton = () => screen.getByRole("button", { name: /建立(教師|管理員)帳號|建立中/ });
const fillNames = (zh = "測試老師", en = "Leo") => {
    fireEvent.change(screen.getByLabelText("中文姓名"), { target: { value: zh } });
    fireEvent.change(screen.getByLabelText("英文姓名"), { target: { value: en } });
};

describe("AdminCreateStaff", () => {
    let confirmSpy;
    beforeEach(() => {
        jest.clearAllMocks();
        useAuth.mockReturnValue({ firebaseUser: fakeAdmin });
        confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);
        Object.assign(navigator, { clipboard: { writeText: jest.fn().mockResolvedValue() } });
    });
    afterEach(() => confirmSpy.mockRestore());

    it("empty submit shows the first validation message", () => {
        renderPage();
        fireEvent.click(submitButton());
        expect(screen.getByRole("alert")).toHaveTextContent("請輸入中文姓名");
        expect(createAcademyStaffAccount).not.toHaveBeenCalled();
    });

    it("non-letter English name, bad username and missing class each show a message", () => {
        renderPage();
        fillNames("測試老師", "李");
        fireEvent.click(submitButton());
        expect(screen.getByRole("alert")).toHaveTextContent("英文姓名請使用英文字母");
        fillNames();
        fireEvent.change(screen.getByLabelText(/登入帳號/), { target: { value: "1x" } });
        fireEvent.click(submitButton());
        expect(screen.getByRole("alert")).toHaveTextContent("登入帳號需為");
        fireEvent.change(screen.getByLabelText(/登入帳號/), { target: { value: "" } });
        fireEvent.click(submitButton());
        expect(screen.getByRole("alert")).toHaveTextContent("請至少選擇一個教師可以管理的班級");
    });

    it("role and class toggle buttons change state", () => {
        renderPage();
        const e3 = screen.getByRole("button", { name: "E3" });
        fireEvent.click(e3);
        expect(e3).toHaveAttribute("aria-pressed", "true");
        fireEvent.click(e3);
        expect(e3).toHaveAttribute("aria-pressed", "false");
        fireEvent.click(screen.getByRole("button", { name: "全部" }));
        ["E1", "E3", "E5", "E7"].forEach(code => expect(screen.getByRole("button", { name: code })).toHaveAttribute("aria-pressed", "true"));
        fireEvent.click(screen.getByRole("button", { name: "管理員" }));
        expect(screen.queryByRole("button", { name: "E1" })).not.toBeInTheDocument();
        expect(submitButton()).toHaveTextContent("建立管理員帳號");
        fireEvent.click(screen.getByRole("button", { name: "教師" }));
        expect(submitButton()).toHaveTextContent("建立教師帳號");
    });

    it("double click creates ONE teacher, shows loading, then shows credentials and copies", async () => {
        const pending = deferred();
        createAcademyStaffAccount.mockReturnValue(pending.promise);
        renderPage();
        fillNames();
        fireEvent.click(screen.getByRole("button", { name: "E1" }));
        fireEvent.click(submitButton());
        fireEvent.click(submitButton());
        expect(submitButton()).toBeDisabled();
        expect(submitButton()).toHaveTextContent("建立中…");
        expect(createAcademyStaffAccount).toHaveBeenCalledTimes(1);
        expect(createAcademyStaffAccount.mock.calls[0][1]).toMatchObject({ role: "teacher", classCodes: ["E1"] });
        await act(async () => pending.resolve(fakeResult));
        expect(screen.getByRole("heading", { name: "已建立教師：測試老師" })).toBeInTheDocument();
        expect(screen.getByText("fakeleo")).toBeInTheDocument();
        expect(screen.getByLabelText("中文姓名")).toHaveValue("");
        expect(submitButton()).toBeEnabled();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "複製全部" })));
        expect(navigator.clipboard.writeText).toHaveBeenCalledWith(expect.stringContaining("登入帳號：fakeleo"));
        expect(screen.getByRole("button", { name: "已複製" })).toBeInTheDocument();
    });

    it("clipboard failure shows a manual-copy message", async () => {
        createAcademyStaffAccount.mockResolvedValue(fakeResult);
        navigator.clipboard.writeText.mockRejectedValue(new Error("denied"));
        renderPage();
        fillNames();
        fireEvent.click(screen.getByRole("button", { name: "E1" }));
        fireEvent.click(submitButton());
        const copyButton = await screen.findByRole("button", { name: "複製全部" });
        await act(async () => fireEvent.click(copyButton));
        expect(screen.getByRole("alert")).toHaveTextContent("無法自動複製");
    });

    it("admin role requires confirmation; cancel sends nothing", () => {
        confirmSpy.mockReturnValue(false);
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: "管理員" }));
        fillNames();
        fireEvent.click(submitButton());
        expect(confirmSpy).toHaveBeenCalled();
        expect(createAcademyStaffAccount).not.toHaveBeenCalled();
    });

    it("rejection shows the error and re-enables", async () => {
        createAcademyStaffAccount.mockRejectedValue(new Error("帳號已存在（測試）"));
        renderPage();
        fillNames();
        fireEvent.click(screen.getByRole("button", { name: "E5" }));
        fireEvent.click(submitButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("帳號已存在（測試）");
        expect(submitButton()).toBeEnabled();
        expect(screen.getByLabelText("中文姓名")).toHaveValue("測試老師");
    });

    it("rejection without a message falls back", async () => {
        createAcademyStaffAccount.mockRejectedValue({});
        renderPage();
        fillNames();
        fireEvent.click(screen.getByRole("button", { name: "E5" }));
        fireEvent.click(submitButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("建立帳號失敗");
    });

    it("unmount while pending does not crash", async () => {
        const pending = deferred();
        createAcademyStaffAccount.mockReturnValue(pending.promise);
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const { unmount } = renderPage();
        fillNames();
        fireEvent.click(screen.getByRole("button", { name: "E1" }));
        fireEvent.click(submitButton());
        unmount();
        await act(async () => pending.resolve(fakeResult));
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });
});
