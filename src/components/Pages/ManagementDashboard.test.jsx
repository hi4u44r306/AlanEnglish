import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter } from "react-router-dom";
import { useAuth } from "../../auth/AuthContext";
import { createGuardianNotificationDraft, getTeacherStudentActivity } from "../../services/learningActivityService";
import { listWeeklyOptOuts, reenableWeeklyReport } from "../../services/guardianWeeklyUnsubscribeService";
import ManagementDashboard from "./ManagementDashboard";

jest.mock("../../auth/AuthContext", () => ({
    useAuth: jest.fn()
}));

jest.mock("../../services/learningActivityService", () => ({
    createGuardianNotificationDraft: jest.fn(),
    getTeacherStudentActivity: jest.fn(),
    markGuardianNotificationSent: jest.fn(),
    upsertGuardianContact: jest.fn()
}));

jest.mock("../../services/guardianWeeklyUnsubscribeService", () => ({
    listWeeklyOptOuts: jest.fn(),
    reenableWeeklyReport: jest.fn()
}));

// 點學生色塊打開摘要（家長資料、提醒都在摘要裡）。
const openStudentDetail = async (name = "行動版測試學生") => {
    render(<MemoryRouter><ManagementDashboard /></MemoryRouter>);
    fireEvent.click(await screen.findByRole("button", { name: new RegExp(`^${name}，`) }));
    return screen.getByRole("region", { name: `${name} 學習摘要` });
};

describe("ManagementDashboard", () => {
    beforeEach(() => {
        listWeeklyOptOuts.mockResolvedValue({ opted_out: [] });
        useAuth.mockReturnValue({
            role: "admin",
            studentProfile: { name: "管理員" },
            firebaseUser: { uid: "admin-test-uid" }
        });
        getTeacherStudentActivity.mockResolvedValue({
            students: [{
                id: 101,
                name: "行動版測試學生",
                email: "mobile-test@example.invalid",
                class: "E3",
                last_login_at: null,
                last_active_at: null,
                last_learning_at: null,
                status: {
                    code: "never",
                    label: "從未使用",
                    inactive_days: null
                },
                conversation: {
                    completed: false,
                    completed_steps: 0,
                    total_steps: 9
                },
                listening: { completed: 0 },
                guardian: null
            }]
        });
    });

    test("家長提醒要先開啟 Email，才能按我已寄出", async () => {
        const { students } = await getTeacherStudentActivity();
        getTeacherStudentActivity.mockResolvedValue({ students: [{ ...students[0], guardian: { email: "parent@example.invalid", is_primary: true, notification_enabled: true } }] });
        createGuardianNotificationDraft.mockResolvedValue({ draft: { id: 9, email: "parent@example.invalid", subject: "提醒", message: "內容" } });
        await openStudentDetail();

        fireEvent.click(screen.getByRole("button", { name: "提醒家長" }));
        const openMail = await screen.findByRole("button", { name: "開啟 Email" });
        expect(openMail).toHaveClass("primary");
        expect(screen.getByRole("button", { name: "我已寄出" })).toBeDisabled();
    });

    test("已有家長 Email 時唯讀並顯示驗證狀態，老師不能在這裡換信箱", async () => {
        const { students } = await getTeacherStudentActivity();
        getTeacherStudentActivity.mockResolvedValue({ students: [{ ...students[0], guardian: { email: "parent@example.invalid", email_verified_at: null, notification_enabled: true } }] });
        await openStudentDetail();

        fireEvent.click(screen.getByRole("button", { name: "家長資料" }));
        const emailInput = await screen.findByLabelText(/家長 Email（尚未驗證）/);
        expect(emailInput).toHaveAttribute("readonly");
        expect(screen.getByText(/變更須由管理員驗證/)).toBeInTheDocument();
    });

    test("家長在週報信裡取消後，編輯畫面顯示提示，老師可以重新開啟", async () => {
        const { students } = await getTeacherStudentActivity();
        getTeacherStudentActivity.mockResolvedValue({ students: [{ ...students[0], guardian: { email: "parent@example.invalid", email_verified_at: "2026-10-01T00:00:00Z", notification_enabled: true } }] });
        listWeeklyOptOuts.mockResolvedValue({ opted_out: [{ student_id: 101, opted_out_at: "2026-11-14T02:00:00Z" }] });
        reenableWeeklyReport.mockResolvedValue({ status: "re_enabled" });
        await openStudentDetail();

        fireEvent.click(screen.getByRole("button", { name: "家長資料" }));
        expect(await screen.findByText(/家長已在週報信裡取消每週學習週報/)).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "重新開啟每週週報" }));
        expect(await screen.findByText("已重新開啟每週學習週報")).toBeInTheDocument();
        expect(reenableWeeklyReport).toHaveBeenCalledWith({ uid: "admin-test-uid" }, 101);
        expect(screen.queryByText(/家長已在週報信裡取消每週學習週報/)).not.toBeInTheDocument();
    });

    test("讀不到取消名單時學生照常顯示、不顯示取消提示", async () => {
        const { students } = await getTeacherStudentActivity();
        getTeacherStudentActivity.mockResolvedValue({ students: [{ ...students[0], guardian: { email: "parent@example.invalid", notification_enabled: true } }] });
        listWeeklyOptOuts.mockRejectedValue(new Error("boom"));
        await openStudentDetail();

        fireEvent.click(screen.getByRole("button", { name: "家長資料" }));
        await screen.findByLabelText(/家長 Email/);
        expect(screen.queryByText(/家長已在週報信裡取消/)).not.toBeInTheDocument();
    });

    test("還沒有家長 Email 時可以在摘要裡第一次填入", async () => {
        await openStudentDetail();

        fireEvent.click(screen.getByRole("button", { name: "＋ 設定家長" }));
        const emailInput = await screen.findByLabelText("家長 Email");
        expect(emailInput).not.toHaveAttribute("readonly");
    });

    test("依班級顯示學生色塊，點顏色只看那個顏色，點色塊看摘要", async () => {
        const { students } = await getTeacherStudentActivity();
        getTeacherStudentActivity.mockResolvedValue({ students: [
            students[0],
            { ...students[0], id: 102, name: "E1 有學習學生", class: "E1", last_active_at: new Date().toISOString(), status: { code: "normal", label: "正常", inactive_days: 1 } },
            { ...students[0], id: 103, name: "E1 很久沒學學生", class: "E1", status: { code: "critical", label: "長期未使用", inactive_days: 40 } }
        ] });
        render(<MemoryRouter><ManagementDashboard /></MemoryRouter>);

        expect(await screen.findByRole("region", { name: "E1 學生" })).toBeInTheDocument();
        expect(screen.getByRole("region", { name: "E3 學生" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "E1 很久沒學學生，兩週以上沒使用" })).toHaveClass("tone-red");
        expect(screen.getByRole("button", { name: "E1 有學習學生，這週有使用" })).toHaveTextContent("今天");

        fireEvent.click(screen.getByRole("button", { name: /^兩週以上沒使用/ }));
        expect(screen.getByRole("button", { name: "E1 很久沒學學生，兩週以上沒使用" })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: "E1 有學習學生，這週有使用" })).not.toBeInTheDocument();
        expect(screen.queryByRole("region", { name: "E3 學生" })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /^兩週以上沒使用/ }));

        fireEvent.click(screen.getByRole("button", { name: /E3 班/ }));
        expect(screen.queryByRole("region", { name: "E1 學生" })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "行動版測試學生，還沒開始使用" }));
        expect(screen.getByRole("region", { name: "行動版測試學生 學習摘要" })).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "每週報告" })).toHaveAttribute("href", "/admin/reports?student=101");
    });

    test("功能搜尋沒打字時不顯示結果；老師搜不到管理員專用功能", async () => {
        useAuth.mockReturnValue({ role: "teacher", studentProfile: { name: "老師" }, firebaseUser: { uid: "teacher-test-uid" } });
        render(<MemoryRouter><ManagementDashboard /></MemoryRouter>);
        await screen.findByRole("region", { name: "E3 學生" });

        expect(screen.queryByRole("link", { name: /帳號管理/ })).not.toBeInTheDocument();
        const search = screen.getByLabelText("搜尋後台功能");
        fireEvent.change(search, { target: { value: "登入卡" } });
        expect(screen.getByRole("link", { name: /帳號管理/ })).toHaveAttribute("href", "/teacher/accounts");
        expect(screen.queryByRole("link", { name: /CSV 批次建立/ })).not.toBeInTheDocument();

        fireEvent.change(search, { target: { value: "會員" } });
        expect(screen.getByText(/找不到，換個說法試試/)).toBeInTheDocument();
    });

    test("色塊一律顯示中文名，英文名放在摘要；沒有中文名時退回原本名字", async () => {
        const { students } = await getTeacherStudentActivity();
        getTeacherStudentActivity.mockResolvedValue({ students: [
            { ...students[0], id: 201, name: "Cody Yang", chinese_name: "楊可迪", english_name: "Cody Yang" },
            { ...students[0], id: 202, name: "林小雨", chinese_name: null, english_name: null }
        ] });
        render(<MemoryRouter><ManagementDashboard /></MemoryRouter>);

        const tile = await screen.findByRole("button", { name: "楊可迪，還沒開始使用" });
        expect(tile).toHaveTextContent("楊可迪");
        expect(tile).not.toHaveTextContent("Cody");
        expect(screen.getByRole("button", { name: "林小雨，還沒開始使用" })).toBeInTheDocument();

        fireEvent.click(tile);
        const detail = screen.getByRole("region", { name: "楊可迪 學習摘要" });
        expect(detail).toHaveTextContent("Cody Yang");
    });
});
