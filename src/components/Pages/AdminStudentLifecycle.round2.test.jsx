import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import AdminStudentLifecycle from "./AdminStudentLifecycle";
import { cancelDeparture, loadCommerceAdmin, loadStudentLifecycle, previewDeparture, processDeparture, restoreStudent, scheduleDeparture } from "../../services/commerceService";
import { toast } from "react-toastify";

const mockAuth = { firebaseUser: { uid: "admin-test" } };
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => mockAuth }));
jest.mock("../../services/commerceService", () => ({
    loadCommerceAdmin: jest.fn(), loadStudentLifecycle: jest.fn(), previewDeparture: jest.fn(), scheduleDeparture: jest.fn(),
    cancelDeparture: jest.fn(), restoreStudent: jest.fn(), processDeparture: jest.fn()
}));
jest.mock("../../services/academyStudentService", () => ({ changeAcademyStudentClass: jest.fn() }));
jest.mock("./ClassChangeDialog", () => ({ onClose }) => <div role="dialog">調班視窗<button onClick={onClose}>關閉調班</button></div>);
jest.mock("./DepartedActivitySummary", () => () => <div>離校生活動摘要</div>);
jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), success: jest.fn(), info: jest.fn() } }));

const students = [
    { id: 1, name: "s1", chinese_name: "甲生", class: "E3", academy_enrollments: [{ status: "active", enrolled_at: "2025-09-01" }] },
    { id: 2, name: "s2", chinese_name: "乙生", class: "E5", academy_enrollments: [{ status: "active", enrolled_at: "2025-09-01", scheduled_departure_at: "2027-01-31" }] },
    { id: 3, name: "s3", chinese_name: "丙生", class: null, academy_enrollments: [{ status: "departed", enrolled_at: "2024-09-01", departed_at: "2026-06-30" }] }
];
const detail = { class_books: [{ name: "E3 課本" }], plans: [{ current_period_end: "2027-02-15T00:00:00Z", subscription_plans: { name: "基本會員" } }] };

const renderPage = async () => { render(<AdminStudentLifecycle />); await act(async () => {}); };
const openStudent = async name => {
    await act(async () => { fireEvent.click(screen.getByText(name).closest("tr").querySelector("button")); });
};

describe("AdminStudentLifecycle round2", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        loadCommerceAdmin.mockResolvedValue({ students });
        loadStudentLifecycle.mockResolvedValue({ detail });
        window.confirm = jest.fn(() => true);
    });

    test("依狀態篩選與搜尋", async () => {
        await renderPage();
        expect(screen.getByText("1 人")).toBeInTheDocument();
        expect(screen.getByText("甲生")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("狀態"), { target: { value: "departed" } });
        expect(screen.getByText("丙生")).toBeInTheDocument();
        expect(screen.getByText("離校生活動摘要")).toBeInTheDocument();
        fireEvent.change(screen.getByPlaceholderText("搜尋姓名或班級"), { target: { value: "不存在" } });
        expect(screen.getByText("0 人")).toBeInTheDocument();
    });

    test("未預覽前不能預定離校；預覽連點只送一次", async () => {
        let resolve;
        previewDeparture.mockReturnValue(new Promise(r => { resolve = r; }));
        await renderPage();
        await openStudent("甲生");
        expect(screen.getByRole("button", { name: /預定離校/ })).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "預覽離校" }));
        fireEvent.click(screen.getByRole("button", { name: "預覽離校" }));
        expect(previewDeparture).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("button", { name: "預覽離校" })).toBeDisabled();
        await act(async () => resolve({ detail: {} }));
        expect(screen.getByRole("button", { name: /預定離校/ })).not.toBeDisabled();
    });

    test("預定離校確認視窗顯示中文日期與方案到期日；取消確認不送出", async () => {
        previewDeparture.mockResolvedValue({ detail: {} });
        window.confirm = jest.fn(() => false);
        await renderPage();
        await openStudent("甲生");
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "預覽離校" })); });
        fireEvent.click(screen.getByRole("button", { name: /預定離校/ }));
        expect(window.confirm.mock.calls[0][0]).toMatch(/\d{4}年\d{1,2}月\d{1,2}日 生效離校/);
        expect(window.confirm.mock.calls[0][0]).toContain("2027年2月15日");
        expect(window.confirm.mock.calls[0][0]).not.toMatch(/NaN|Invalid/);
        expect(scheduleDeparture).not.toHaveBeenCalled();
    });

    test("預定離校成功後收合並重新載入；失敗顯示錯誤並恢復", async () => {
        previewDeparture.mockResolvedValue({ detail: {} });
        scheduleDeparture.mockRejectedValueOnce(new Error("日期不可早於今天"));
        await renderPage();
        await openStudent("甲生");
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "預覽離校" })); });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /預定離校/ })); });
        expect(toast.error).toHaveBeenCalledWith("日期不可早於今天");
        expect(screen.getByRole("button", { name: /預定離校/ })).not.toBeDisabled();
        scheduleDeparture.mockResolvedValueOnce({});
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /預定離校/ })); });
        expect(toast.success).toHaveBeenCalledWith("學生生命週期已更新");
        expect(loadCommerceAdmin).toHaveBeenCalledTimes(2);
        expect(screen.queryByRole("button", { name: "預覽離校" })).not.toBeInTheDocument();
    });

    test("預定離校學生可取消預定或執行到期離校", async () => {
        cancelDeparture.mockResolvedValue({});
        await renderPage();
        fireEvent.change(screen.getByLabelText("狀態"), { target: { value: "scheduled" } });
        await openStudent("乙生");
        expect(screen.getByRole("button", { name: "執行到期離校" })).toBeInTheDocument();
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /取消預定/ })); });
        expect(cancelDeparture).toHaveBeenCalledWith(mockAuth.firebaseUser, 2);
        expect(processDeparture).not.toHaveBeenCalled();
    });

    test("離校生可恢復在校，且沒有調整班級按鈕", async () => {
        restoreStudent.mockResolvedValue({});
        await renderPage();
        fireEvent.change(screen.getByLabelText("狀態"), { target: { value: "departed" } });
        expect(screen.queryByRole("button", { name: "調整班級" })).not.toBeInTheDocument();
        await openStudent("丙生");
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /恢復在校/ })); });
        expect(restoreStudent).toHaveBeenCalledWith(mockAuth.firebaseUser, 3);
    });

    test("再點一次收起詳細資料；讀取失敗顯示錯誤", async () => {
        loadStudentLifecycle.mockRejectedValueOnce(new Error("讀取學生失敗"));
        await renderPage();
        await openStudent("甲生");
        expect(toast.error).toHaveBeenCalledWith("讀取學生失敗");
        expect(screen.getByRole("button", { name: "收起方案與影響" })).toHaveAttribute("aria-expanded", "true");
        fireEvent.click(screen.getByRole("button", { name: "收起方案與影響" }));
        expect(screen.getByRole("button", { name: "查看方案與影響" })).toHaveAttribute("aria-expanded", "false");
    });

    test("調整班級開啟與關閉視窗", async () => {
        await renderPage();
        fireEvent.click(screen.getByRole("button", { name: "調整班級" }));
        expect(screen.getByRole("dialog")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "關閉調班" }));
        await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    });
});
