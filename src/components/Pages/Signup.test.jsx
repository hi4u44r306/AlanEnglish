import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { onAuthStateChanged } from "firebase/auth";
import QRCode from "qrcode";
import Signup from "./Signup";
import { createAcademyStudent, listAcademyClasses } from "../../services/academyStudentService";

jest.mock("./firebase-config", () => ({ authentication: {} }));
jest.mock("firebase/auth", () => ({ onAuthStateChanged: jest.fn() }));
jest.mock("qrcode", () => ({ __esModule: true, default: { toDataURL: jest.fn(() => Promise.resolve("data:image/png;base64,FAKE")) } }));
jest.mock("../fragment/StudentLoginCardDownloads", () => ({ onDownloaded }) => <button type="button" onClick={onDownloaded}>下載登入卡圖片</button>);
jest.mock("../../services/academyStudentService", () => ({ createAcademyStudent: jest.fn(), listAcademyClasses: jest.fn() }));

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const fakeTeacher = { uid: "fake-teacher" };
const classes = [{ id: "E1", code: "E1", name_zh: "E1 班" }, { id: "E3", code: "E3", name_zh: "E3 班" }];
const created = { credentials: { username: "fakekid", activation_url: "https://fake.invalid/a?t=FAKE", recovery_codes: ["FAKE-A", "FAKE-B"] } };

let authCallback;
const renderPage = (user = fakeTeacher) => {
    onAuthStateChanged.mockImplementation((_auth, callback) => {
        authCallback = callback;
        callback(user);
        return jest.fn();
    });
    return render(
        <MemoryRouter initialEntries={["/start", "/teacher/accounts/create"]} initialIndex={1}>
            <Routes>
                <Route path="/start" element={<h1>上一頁</h1>} />
                <Route path="/teacher/accounts/create" element={<Signup />} />
                <Route path="/login" element={<h1>登入頁</h1>} />
            </Routes>
        </MemoryRouter>
    );
};

const submitButton = () => screen.getByRole("button", { name: /建立學生帳號|正在建立帳號/ });
const fillValid = () => {
    fireEvent.change(screen.getByPlaceholderText("例如：王小明"), { target: { value: "測試學生" } });
    fireEvent.change(screen.getByPlaceholderText("例如：David"), { target: { value: "Fake Kid" } });
};

describe("Signup 快速建立英文班學生", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        listAcademyClasses.mockResolvedValue(classes);
        QRCode.toDataURL.mockResolvedValue("data:image/png;base64,FAKE");
        window.scrollTo = jest.fn();
        window.print = jest.fn();
        Object.assign(navigator, { clipboard: { writeText: jest.fn().mockResolvedValue() } });
    });

    it("shows auth-checking state before firebase answers", () => {
        onAuthStateChanged.mockImplementation(() => jest.fn());
        render(<MemoryRouter><Signup /></MemoryRouter>);
        expect(screen.getByText("正在確認登入狀態⋯")).toBeInTheDocument();
    });

    it("signed-out state: '前往登入' button navigates to login", () => {
        renderPage(null);
        fireEvent.click(screen.getByRole("button", { name: "前往登入" }));
        expect(screen.getByRole("heading", { name: "登入頁" })).toBeInTheDocument();
    });

    it("back button navigates back", async () => {
        renderPage();
        await screen.findByRole("option", { name: "E3｜E3 班" });
        fireEvent.click(screen.getByRole("button", { name: "← 返回" }));
        expect(screen.getByRole("heading", { name: "上一頁" })).toBeInTheDocument();
    });

    it("class loading disables submit, then enables", async () => {
        const pending = deferred();
        listAcademyClasses.mockReturnValueOnce(pending.promise);
        renderPage();
        expect(screen.getByText("正在讀取班級⋯")).toBeInTheDocument();
        expect(submitButton()).toBeDisabled();
        await act(async () => pending.resolve(classes));
        expect(submitButton()).toBeEnabled();
    });

    it("class load error shows message and the retry button reloads", async () => {
        listAcademyClasses.mockRejectedValueOnce(new Error("班級讀取失敗（測試）"));
        renderPage();
        expect(await screen.findByText("班級讀取失敗（測試）")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "重新讀取" }));
        await waitFor(() => expect(screen.queryByText("班級讀取失敗（測試）")).not.toBeInTheDocument());
        expect(listAcademyClasses).toHaveBeenCalledTimes(2);
    });

    it("regression: changing the class does not re-fetch the class list or disable submit", async () => {
        renderPage();
        await screen.findByRole("option", { name: "E3｜E3 班" });
        await waitFor(() => expect(submitButton()).toBeEnabled());
        expect(listAcademyClasses).toHaveBeenCalledTimes(1);
        fireEvent.change(screen.getByRole("combobox"), { target: { value: "E3" } });
        expect(submitButton()).toBeEnabled();
        await act(async () => {});
        expect(listAcademyClasses).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("combobox")).toHaveValue("E3");
    });

    it("switches to the first server class when the default is not offered", async () => {
        listAcademyClasses.mockResolvedValue([{ id: "E5", code: "E5", name_zh: "E5 班" }]);
        renderPage();
        await waitFor(() => expect(screen.getByRole("combobox")).toHaveValue("E5"));
    });

    it("empty submit shows a validation message", async () => {
        renderPage();
        await waitFor(() => expect(submitButton()).toBeEnabled());
        fireEvent.submit(submitButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent("請輸入學生中文姓名");
        expect(createAcademyStudent).not.toHaveBeenCalled();
    });

    it.each([
        [{ en: "王" }, "英文姓名請使用英文字母"],
        [{ user: "9x" }, "登入帳號需為"],
        [{ ends: "2000-01-01" }, "權限截止日不可早於入班日期"]
    ])("invalid input %o shows %s", async (input, text) => {
        renderPage();
        await waitFor(() => expect(submitButton()).toBeEnabled());
        fillValid();
        if (input.en) fireEvent.change(screen.getByPlaceholderText("例如：David"), { target: { value: input.en } });
        if (input.user) fireEvent.change(screen.getByPlaceholderText(/例如 davidchen/), { target: { value: input.user } });
        if (input.ends) fireEvent.change(document.querySelector("input[name=accessEndsAt]"), { target: { value: input.ends } });
        fireEvent.submit(submitButton().closest("form"));
        expect(screen.getByRole("alert")).toHaveTextContent(text);
    });

    it("double click creates ONE student, shows loading, then the login card with working buttons", async () => {
        const pending = deferred();
        createAcademyStudent.mockReturnValue(pending.promise);
        renderPage();
        await waitFor(() => expect(submitButton()).toBeEnabled());
        fillValid();
        fireEvent.click(submitButton());
        fireEvent.click(submitButton());
        expect(submitButton()).toBeDisabled();
        expect(submitButton()).toHaveTextContent("正在建立帳號⋯");
        expect(createAcademyStudent).toHaveBeenCalledTimes(1);
        await act(async () => pending.resolve(created));
        expect(screen.getByRole("heading", { name: "學生帳號建立成功" })).toBeInTheDocument();
        expect(await screen.findByAltText("學生帳號啟用 QR Code")).toBeInTheDocument();

        await act(async () => fireEvent.click(screen.getByRole("button", { name: "複製登入帳號" })));
        expect(navigator.clipboard.writeText).toHaveBeenLastCalledWith("fakekid");
        expect(screen.getByText("登入帳號已複製")).toBeInTheDocument();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "複製啟用連結" })));
        expect(screen.getByText("啟用連結已複製")).toBeInTheDocument();
        await act(async () => fireEvent.click(screen.getByRole("button", { name: "複製完整登入資料" })));
        expect(navigator.clipboard.writeText).toHaveBeenLastCalledWith(expect.stringContaining("復原碼 2：FAKE-B"));
        fireEvent.click(screen.getByRole("button", { name: "列印登入卡" }));
        expect(window.print).toHaveBeenCalled();
        expect(document.body).toHaveClass("academy-printing-card");
        act(() => { window.dispatchEvent(new Event("afterprint")); });
        expect(document.body).not.toHaveClass("academy-printing-card");

        const confirmSpy = jest.spyOn(window, "confirm");
        fireEvent.click(screen.getByRole("button", { name: "建立下一位學生" }));
        expect(confirmSpy).not.toHaveBeenCalled();
        expect(screen.getByPlaceholderText("例如：王小明")).toHaveValue("");
        confirmSpy.mockRestore();
    });

    it("clipboard failure shows the manual-copy hint", async () => {
        createAcademyStudent.mockResolvedValue(created);
        navigator.clipboard.writeText.mockRejectedValue(new Error("denied"));
        renderPage();
        await waitFor(() => expect(submitButton()).toBeEnabled());
        fillValid();
        fireEvent.click(submitButton());
        const copy = await screen.findByRole("button", { name: "複製登入帳號" });
        await act(async () => fireEvent.click(copy));
        expect(screen.getByText("無法自動複製，請長按內容手動複製")).toBeInTheDocument();
    });

    it("'建立下一位學生' asks for confirmation when the card was not saved; cancel keeps the card", async () => {
        createAcademyStudent.mockResolvedValue(created);
        const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(false);
        renderPage();
        await waitFor(() => expect(submitButton()).toBeEnabled());
        fillValid();
        fireEvent.click(submitButton());
        fireEvent.click(await screen.findByRole("button", { name: "建立下一位學生" }));
        expect(confirmSpy).toHaveBeenCalled();
        expect(screen.getByRole("heading", { name: "學生帳號建立成功" })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "下載登入卡圖片" }));
        confirmSpy.mockClear();
        fireEvent.click(screen.getByRole("button", { name: "建立下一位學生" }));
        expect(confirmSpy).not.toHaveBeenCalled();
        expect(screen.getByPlaceholderText("例如：David")).toHaveValue("");
        confirmSpy.mockRestore();
    });

    it("rejection shows the error and re-enables submit", async () => {
        createAcademyStudent.mockRejectedValue(new Error("帳號重複（測試）"));
        renderPage();
        await waitFor(() => expect(submitButton()).toBeEnabled());
        fillValid();
        fireEvent.click(submitButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("帳號重複（測試）");
        expect(submitButton()).toBeEnabled();
        expect(submitButton()).toHaveTextContent("建立學生帳號");
    });

    it("session lost after load shows a message instead of calling the server", async () => {
        renderPage();
        await waitFor(() => expect(submitButton()).toBeEnabled());
        act(() => authCallback(null));
        expect(screen.getByRole("heading", { name: "登入狀態已失效" })).toBeInTheDocument();
    });

    it("unmount while creating does not crash", async () => {
        const pending = deferred();
        createAcademyStudent.mockReturnValue(pending.promise);
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const { unmount } = renderPage();
        await waitFor(() => expect(submitButton()).toBeEnabled());
        fillValid();
        fireEvent.click(submitButton());
        unmount();
        await act(async () => pending.resolve(created));
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });
});
