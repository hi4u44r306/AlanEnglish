import React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import TeacherAttendance from "./TeacherAttendance";
import { useAuth } from "../../auth/AuthContext";
import {
    deleteVideoSegment,
    getAttendanceBootstrap,
    getClassSchedule,
    getClassSession,
    getMakeupOverview,
    saveClassSession,
    saveVideoSegment
} from "../../services/attendanceService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../hooks/useUnsavedChanges", () => ({ __esModule: true, default: jest.fn() }));
jest.mock("../../services/attendanceService", () => ({
    ATTENDANCE_STATUS_OPTIONS: [
        { value: "present", label: "出席" },
        { value: "late", label: "遲到" },
        { value: "leave", label: "請假" },
        { value: "absent", label: "缺席" }
    ],
    needsMakeup: status => status === "absent" || status === "leave",
    deleteVideoSegment: jest.fn(),
    getAttendanceBootstrap: jest.fn(),
    getClassSession: jest.fn(),
    getClassSchedule: jest.fn(),
    getMakeupOverview: jest.fn(),
    saveClassSession: jest.fn(),
    saveVideoSegment: jest.fn()
}));

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const fakeUser = { uid: "fake-teacher" };
const TODAY = "2026-12-10";
const boot = { classes: ["E1", "E3"], today: TODAY, max_date: "2026-12-31", can_manage_segments: true };
const segment = { id: 70, book_id: 1, title: "測試 P.1", video_url: "https://www.youtube.com/watch?v=FAKE", start_seconds: 0, end_seconds: 60 };
const sessionData = (overrides = {}) => ({
    session: { note: "" },
    roster: [{ id: 1, name: "測試甲" }, { id: 2, name: "測試乙", english_name: "Fake B" }],
    attendance: [],
    items: [],
    options: {
        books: [{ id: 1, name: "測試教材" }],
        video_segments: [segment],
        tracks: [{ id: 5, book_id: 1, page: 3, title: "測試音檔" }],
        assignments: [{ id: 8, assigned_date: TODAY, title: "測試作業" }]
    },
    ...overrides
});
const week = { days: [{ date: "2026-12-07", items: [], leave: [], absent: [] }, { date: TODAY, items: [], leave: [], absent: [] }, { date: "2026-12-11", items: [], leave: [], absent: [] }] };

const saveButton = () => screen.getByRole("button", { name: /儲存點名與進度|儲存課前登記|儲存中/ });
const loaded = () => screen.findByRole("heading", { name: /1\. 點名/ });

describe("TeacherAttendance", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        useAuth.mockReturnValue({ firebaseUser: fakeUser });
        getAttendanceBootstrap.mockResolvedValue(boot);
        getClassSession.mockResolvedValue(sessionData());
        getMakeupOverview.mockResolvedValue({ sessions: [] });
        getClassSchedule.mockResolvedValue(week);
        saveClassSession.mockImplementation(async (_user, payload) => ({ ...sessionData(), attendance: payload.attendance, items: payload.items.map((item, i) => ({ ...item, id: 100 + i })) }));
    });

    it("shows loading then the roster", async () => {
        render(<TeacherAttendance />);
        expect(screen.getByText("正在讀取班級資料…")).toBeInTheDocument();
        await loaded();
        expect(screen.getByText("測試甲")).toBeInTheDocument();
        expect(getClassSession).toHaveBeenCalledWith(fakeUser, "E1", TODAY);
    });

    it("no classes → empty-permission message", async () => {
        getAttendanceBootstrap.mockResolvedValue({ ...boot, classes: [] });
        render(<TeacherAttendance />);
        expect(await screen.findByText(/目前沒有可以點名的班級/)).toBeInTheDocument();
    });

    it("regression: bootstrap network failure shows the error instead of crashing the page", async () => {
        getAttendanceBootstrap.mockRejectedValue(new Error("網路錯誤（測試）"));
        render(<TeacherAttendance />);
        expect(await screen.findByRole("alert")).toHaveTextContent("網路錯誤（測試）");
        expect(screen.getByRole("heading", { name: "點名與補課" })).toBeInTheDocument();
    });

    it("regression: bootstrap failure offers a retry button that reloads", async () => {
        getAttendanceBootstrap.mockRejectedValueOnce(new Error("網路錯誤（測試）"));
        render(<TeacherAttendance />);
        fireEvent.click(await screen.findByRole("button", { name: "重新讀取" }));
        await loaded();
        expect(getAttendanceBootstrap).toHaveBeenCalledTimes(2);
    });

    it("session load failure shows an error alert", async () => {
        getClassSession.mockRejectedValue(new Error("讀取點名失敗（測試）"));
        render(<TeacherAttendance />);
        expect(await screen.findByRole("alert")).toHaveTextContent("讀取點名失敗（測試）");
    });

    it("status buttons toggle, 'all present' fills the rest, empty roster disables save", async () => {
        render(<TeacherAttendance />);
        await loaded();
        const groupA = screen.getByRole("group", { name: "測試甲 的出席狀態" });
        const absent = within(groupA).getByRole("button", { name: "缺席" });
        fireEvent.click(absent);
        expect(absent).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByText("需要補課：測試甲")).toBeInTheDocument();
        fireEvent.click(absent);
        expect(absent).toHaveAttribute("aria-pressed", "false");
        fireEvent.click(within(groupA).getByRole("button", { name: "遲到" }));
        fireEvent.click(screen.getByRole("button", { name: "未點名的都設為出席" }));
        expect(within(groupA).getByRole("button", { name: "遲到" })).toHaveAttribute("aria-pressed", "true");
        expect(within(screen.getByRole("group", { name: "測試乙 的出席狀態" })).getByRole("button", { name: "出席" })).toHaveAttribute("aria-pressed", "true");
    });

    it("empty roster shows message and save is disabled", async () => {
        getClassSession.mockResolvedValue(sessionData({ roster: [] }));
        render(<TeacherAttendance />);
        expect(await screen.findByText("這個班級目前沒有在學學生。")).toBeInTheDocument();
        expect(saveButton()).toBeDisabled();
    });

    it("item adding: segment, manual video validation, listening, assignment, and remove", async () => {
        render(<TeacherAttendance />);
        await loaded();
        fireEvent.click(screen.getByRole("button", { name: /測試 P\.1 ·/ }));
        expect(screen.getByText("1 項")).toBeInTheDocument();

        const addManual = screen.getByRole("button", { name: "加入今天的進度" });
        fireEvent.click(addManual);
        expect(screen.getByRole("alert")).toHaveTextContent("請貼上 YouTube 影片網址");
        fireEvent.change(screen.getByLabelText("YouTube 影片網址"), { target: { value: "https://www.youtube.com/watch?v=FAKE2" } });
        fireEvent.change(screen.getByLabelText("開始（分:秒）"), { target: { value: "abc" } });
        fireEvent.click(addManual);
        expect(screen.getByRole("alert")).toHaveTextContent("開始時間請用 分:秒");
        fireEvent.change(screen.getByLabelText("開始（分:秒）"), { target: { value: "5:00" } });
        fireEvent.change(screen.getByLabelText("結束（分:秒）"), { target: { value: "4:00" } });
        fireEvent.click(addManual);
        expect(screen.getByRole("alert")).toHaveTextContent("結束時間要晚於開始時間");
        fireEvent.change(screen.getByLabelText("結束（分:秒）"), { target: { value: "x" } });
        fireEvent.click(addManual);
        expect(screen.getByRole("alert")).toHaveTextContent("結束時間請用 分:秒");
        fireEvent.change(screen.getByLabelText("結束（分:秒）"), { target: { value: "6:00" } });
        fireEvent.click(addManual);
        expect(screen.getByText("2 項")).toBeInTheDocument();
        expect(screen.getByLabelText("YouTube 影片網址")).toHaveValue("");

        fireEvent.click(screen.getByRole("button", { name: "聽力音檔" }));
        const addTrack = screen.getByRole("button", { name: "加入" });
        expect(addTrack).toBeDisabled();
        fireEvent.change(screen.getByLabelText("音檔"), { target: { value: "5" } });
        fireEvent.click(addTrack);
        expect(screen.getByText("3 項")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "作業" }));
        fireEvent.change(screen.getByLabelText("作業"), { target: { value: "8" } });
        fireEvent.click(screen.getByRole("button", { name: "加入" }));
        expect(screen.getByText("4 項")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "加入" }));
        expect(screen.getByText("4 項")).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "移除 測試作業" }));
        expect(screen.getByText("3 項")).toBeInTheDocument();
    });

    it("save: double click saves ONCE, shows saving, then success message", async () => {
        const pending = deferred();
        saveClassSession.mockReturnValueOnce(pending.promise);
        render(<TeacherAttendance />);
        await loaded();
        fireEvent.click(within(screen.getByRole("group", { name: "測試甲 的出席狀態" })).getByRole("button", { name: "缺席" }));
        fireEvent.click(saveButton());
        fireEvent.click(saveButton());
        expect(saveButton()).toBeDisabled();
        expect(saveButton()).toHaveTextContent("儲存中…");
        expect(saveClassSession).toHaveBeenCalledTimes(1);
        expect(saveClassSession.mock.calls[0][1]).toMatchObject({ class_code: "E1", session_date: TODAY, attendance: [{ student_id: 1, status: "absent" }] });
        await act(async () => pending.resolve(sessionData({ attendance: [{ student_id: 1, status: "absent" }] })));
        expect(screen.getByRole("status")).toHaveTextContent("加入今天的教學進度後，缺席／請假的學生才會看到補課按鈕");
        expect(saveButton()).toBeEnabled();
    });

    it("save rejection shows the error and re-enables", async () => {
        saveClassSession.mockRejectedValueOnce(new Error("儲存失敗（測試）"));
        render(<TeacherAttendance />);
        await loaded();
        fireEvent.click(saveButton());
        expect(await screen.findByRole("alert")).toHaveTextContent("儲存失敗（測試）");
        expect(saveButton()).toBeEnabled();
    });

    it("schedule buttons: next week / previous week / today / day button change the date", async () => {
        render(<TeacherAttendance />);
        await loaded();
        fireEvent.click(screen.getByRole("button", { name: "下一週" }));
        await waitFor(() => expect(getClassSession).toHaveBeenLastCalledWith(fakeUser, "E1", "2026-12-17"));
        await screen.findByRole("heading", { name: /1\. 課前登記請假/ });
        fireEvent.click(screen.getByRole("button", { name: "上一週" }));
        await waitFor(() => expect(getClassSession).toHaveBeenLastCalledWith(fakeUser, "E1", TODAY));
        fireEvent.click(await screen.findByRole("button", { name: /週一/ }));
        await waitFor(() => expect(getClassSession).toHaveBeenLastCalledWith(fakeUser, "E1", "2026-12-07"));
        fireEvent.click(await screen.findByRole("button", { name: "今天" }));
        await waitFor(() => expect(getClassSession).toHaveBeenLastCalledWith(fakeUser, "E1", TODAY));
    });

    it("future date only offers leave and uses the pre-class save label", async () => {
        render(<TeacherAttendance />);
        await loaded();
        fireEvent.change(screen.getByLabelText("上課日期"), { target: { value: "2026-12-20" } });
        await screen.findByRole("heading", { name: /1\. 課前登記請假/ });
        const group = screen.getByRole("group", { name: "測試甲 的出席狀態" });
        expect(within(group).getAllByRole("button").map(b => b.textContent)).toEqual(["請假"]);
        expect(saveButton()).toHaveTextContent("儲存課前登記");
    });

    it("unsaved changes: switching class asks; cancel stays, discard switches, save-then-switch saves", async () => {
        render(<TeacherAttendance />);
        await loaded();
        const mark = () => fireEvent.click(within(screen.getByRole("group", { name: "測試甲 的出席狀態" })).getByRole("button", { name: "出席" }));
        mark();
        fireEvent.change(screen.getByLabelText("班級"), { target: { value: "E3" } });
        expect(screen.getByRole("alertdialog")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "取消" }));
        expect(screen.queryByRole("alertdialog")).not.toBeInTheDocument();
        expect(getClassSession).toHaveBeenCalledTimes(1);

        fireEvent.change(screen.getByLabelText("班級"), { target: { value: "E3" } });
        fireEvent.click(screen.getByRole("button", { name: "儲存後切換" }));
        await waitFor(() => expect(saveClassSession).toHaveBeenCalledTimes(1));
        await waitFor(() => expect(getClassSession).toHaveBeenLastCalledWith(fakeUser, "E3", TODAY));
        await loaded();

        mark();
        fireEvent.change(screen.getByLabelText("班級"), { target: { value: "E1" } });
        fireEvent.click(screen.getByRole("button", { name: "不儲存" }));
        await waitFor(() => expect(getClassSession).toHaveBeenLastCalledWith(fakeUser, "E1", TODAY));
        expect(saveClassSession).toHaveBeenCalledTimes(1);
    });

    it("save-then-switch does NOT switch when the save fails", async () => {
        saveClassSession.mockRejectedValueOnce(new Error("儲存失敗（測試）"));
        render(<TeacherAttendance />);
        await loaded();
        fireEvent.click(within(screen.getByRole("group", { name: "測試甲 的出席狀態" })).getByRole("button", { name: "出席" }));
        fireEvent.change(screen.getByLabelText("班級"), { target: { value: "E3" } });
        fireEvent.click(screen.getByRole("button", { name: "儲存後切換" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("儲存失敗（測試）");
        expect(getClassSession).not.toHaveBeenCalledWith(fakeUser, "E3", TODAY);
    });

    it("admin: save segment and remove segment", async () => {
        saveVideoSegment.mockResolvedValue({});
        deleteVideoSegment.mockResolvedValue({});
        const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);
        render(<TeacherAttendance />);
        await loaded();
        const saveSeg = screen.getByRole("button", { name: "存成對照表（管理員）" });
        expect(saveSeg).toBeDisabled();
        fireEvent.change(screen.getByLabelText("YouTube 影片網址"), { target: { value: "https://www.youtube.com/watch?v=FAKE3" } });
        fireEvent.change(screen.getByLabelText("頁碼從"), { target: { value: "4" } });
        fireEvent.click(saveSeg);
        expect(await screen.findByRole("status")).toHaveTextContent("已存入影片時間對照表");
        expect(saveVideoSegment).toHaveBeenCalledWith(fakeUser, expect.objectContaining({ book_id: 1, page_from: 4, page_to: 4 }));

        fireEvent.click(screen.getByRole("button", { name: "停用 測試 P.1 的對照" }));
        await waitFor(() => expect(screen.queryByRole("button", { name: /測試 P\.1 ·/ })).not.toBeInTheDocument());
        confirmSpy.mockRestore();
    });

    it("admin: save/delete segment failures show errors", async () => {
        saveVideoSegment.mockRejectedValue(new Error("對照儲存失敗（測試）"));
        deleteVideoSegment.mockRejectedValue(new Error("停用失敗（測試）"));
        const confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);
        render(<TeacherAttendance />);
        await loaded();
        fireEvent.change(screen.getByLabelText("YouTube 影片網址"), { target: { value: "https://www.youtube.com/watch?v=FAKE3" } });
        fireEvent.change(screen.getByLabelText("頁碼從"), { target: { value: "4" } });
        fireEvent.click(screen.getByRole("button", { name: "存成對照表（管理員）" }));
        expect(await screen.findByRole("alert")).toHaveTextContent("對照儲存失敗（測試）");
        expect(screen.getByRole("button", { name: "存成對照表（管理員）" })).toBeEnabled();
        fireEvent.click(screen.getByRole("button", { name: "停用 測試 P.1 的對照" }));
        await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("停用失敗（測試）"));
        confirmSpy.mockRestore();
    });

    it("overview date button jumps to that session", async () => {
        getMakeupOverview.mockResolvedValue({ sessions: [{ id: 3, session_date: "2026-12-03", total: 2, students: [{ student_id: 1, name: "測試甲", status: "absent", done: 1 }] }] });
        render(<TeacherAttendance />);
        await loaded();
        expect(screen.getByText("1／2")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "2026-12-03" }));
        await waitFor(() => expect(getClassSession).toHaveBeenLastCalledWith(fakeUser, "E1", "2026-12-03"));
    });

    it("unmount while loading does not crash", async () => {
        const pending = deferred();
        getClassSession.mockReturnValue(pending.promise);
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const { unmount } = render(<TeacherAttendance />);
        await waitFor(() => expect(getClassSession).toHaveBeenCalled());
        unmount();
        await act(async () => pending.resolve(sessionData()));
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });
});
