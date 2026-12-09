import React from "react";
import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import StudentNotifications from "./StudentNotifications";
import { useAuth } from "../../auth/AuthContext";
import { getStudentNotifications, markAllStudentNotificationsRead, markStudentNotificationRead } from "../../services/membershipService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/membershipService", () => ({
    getStudentNotifications: jest.fn(),
    markAllStudentNotificationsRead: jest.fn(),
    markStudentNotificationRead: jest.fn()
}));
describe("StudentNotifications", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        useAuth.mockReturnValue({ firebaseUser: { uid: "student-1" } });
        getStudentNotifications
            .mockResolvedValueOnce({
                notifications: [
                    { id: 8, title: "作業提醒", body: "今天有新的聽力作業", created_at: "2026-08-26T03:00:00.000Z", read_at: null },
                    { id: 7, title: "獎勵已入帳", body: "你獲得 20 XP", created_at: "2026-08-25T03:00:00.000Z", read_at: "2026-08-25T04:00:00.000Z" }
                ],
                has_more: true,
                next_before: "2026-08-25T03:00:00.000Z"
            })
            .mockResolvedValueOnce({
                notifications: [{ id: 6, title: "較早通知", body: "保留通知紀錄", created_at: "2026-08-24T03:00:00.000Z", read_at: null }],
                has_more: false,
                next_before: null
            });
        markStudentNotificationRead.mockResolvedValue({ success: true });
        markAllStudentNotificationsRead.mockResolvedValue({ success: true });
    });

    it("shows all loaded notifications, marks one read, and loads earlier notifications", async () => {
        render(<MemoryRouter><StudentNotifications /></MemoryRouter>);

        expect(await screen.findByRole("heading", { name: "所有通知" })).toBeInTheDocument();
        expect(await screen.findByText("作業提醒")).toBeInTheDocument();
        expect(screen.getByText("獎勵已入帳")).toBeInTheDocument();
        expect(getStudentNotifications).toHaveBeenCalledWith({ uid: "student-1" }, { limit: 30 });

        fireEvent.click(screen.getByRole("button", { name: "標示已讀" }));
        await waitFor(() => expect(markStudentNotificationRead).toHaveBeenCalledWith({ uid: "student-1" }, 8));

        fireEvent.click(screen.getByRole("button", { name: "載入更早的通知" }));
        await waitFor(() => expect(getStudentNotifications).toHaveBeenLastCalledWith(
            { uid: "student-1" },
            { limit: 30, before: "2026-08-25T03:00:00.000Z" }
        ));
        expect(await screen.findByText("較早通知")).toBeInTheDocument();
    });

    it("announces read notifications so the navbar badge updates immediately", async () => {
        const readEvents = [];
        const listener = event => readEvents.push(event.detail.notificationIds);
        window.addEventListener("ae:notifications-read", listener);
        render(<MemoryRouter><StudentNotifications /></MemoryRouter>);

        await screen.findByText("作業提醒");
        fireEvent.click(screen.getByRole("button", { name: "全部標示已讀" }));

        await waitFor(() => expect(markAllStudentNotificationsRead).toHaveBeenCalledWith({ uid: "student-1" }));
        expect(readEvents).toContain("all");
        window.removeEventListener("ae:notifications-read", listener);
    });

    it("opens the assignments page when an assignment notification is clicked", async () => {
        getStudentNotifications.mockReset();
        getStudentNotifications.mockResolvedValue({
            notifications: [{
                id: 12,
                notification_type: "assignment",
                title: "新的班級作業",
                body: "老師發布了新的聽力作業",
                metadata: { target_path: "/student/assignments" },
                created_at: "2026-09-23T03:00:00.000Z",
                read_at: null
            }],
            has_more: false,
            next_before: null
        });

        render(
            <MemoryRouter initialEntries={["/student/notifications"]}>
                <Routes>
                    <Route path="/student/notifications" element={<StudentNotifications />} />
                    <Route path="/student/assignments" element={<h1>班級作業</h1>} />
                </Routes>
            </MemoryRouter>
        );

        const notificationLink = await screen.findByRole("link", { name: /新的班級作業/ });
        fireEvent.click(notificationLink);

        expect(await screen.findByRole("heading", { name: "班級作業" })).toBeInTheDocument();
        await waitFor(() => expect(markStudentNotificationRead).toHaveBeenCalledWith({ uid: "student-1" }, 12));
    });

    // 「好友與戰績」頁已在 #521 收掉（/student/friends 轉到我的進度），好友通知只顯示、不再是連結。
    it("shows a friend notification without linking to the retired friends page", async () => {
        getStudentNotifications.mockReset();
        getStudentNotifications.mockResolvedValue({
            notifications: [{
                id: 13,
                notification_type: "social",
                title: "新的好友邀請",
                body: "Amy 想加你為好友",
                metadata: { friendship_id: 5, target_path: "/student/friends" },
                created_at: "2026-09-23T03:00:00.000Z",
                read_at: null
            }],
            has_more: false,
            next_before: null
        });

        render(<MemoryRouter><StudentNotifications /></MemoryRouter>);

        expect(await screen.findByText("新的好友邀請")).toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /新的好友邀請/ })).not.toBeInTheDocument();
    });

    it("keeps device notification settings out of the notification inbox", async () => {
        render(
            <MemoryRouter initialEntries={[{ pathname: "/student/notifications", state: { pushSetup: true, returnTo: "/student/dashboard" } }]}>
                <StudentNotifications />
            </MemoryRouter>
        );
        expect(await screen.findByRole("heading", { name: "所有通知" })).toBeInTheDocument();
        expect(screen.queryByText("手機推播")).not.toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /開啟此裝置推播|關閉此裝置推播|傳送測試通知/ })).not.toBeInTheDocument();
    });
});
