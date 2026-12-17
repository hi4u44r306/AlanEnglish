import { createWeeklyReportGuardianDraft, getWeeklyReport } from "./weeklyReportService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const body = () => JSON.parse(fetch.mock.calls[0][1].body);
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ report: {} })));
    user = { uid: "fixture", role: "student", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

test("a student's own report omits student_id so the backend uses the token identity", async () => {
    await getWeeklyReport(user);
    expect(fetch.mock.calls[0][0]).toBe("https://project.supabase.co/functions/v1/weekly-report");
    expect(fetch.mock.calls[0][1].headers.Authorization).toBe("Bearer id-token");
    expect(body()).toEqual({ action: "report", week_offset: 0 });
});

test("staff may request a specific student and week", async () => {
    await getWeeklyReport(user, { studentId: "s-9", weekOffset: -2 });
    expect(body()).toEqual({ action: "report", student_id: "s-9", week_offset: -2 });
    fetch.mockClear();
    await createWeeklyReportGuardianDraft(user, { studentId: "s-9" });
    expect(body()).toEqual({ action: "guardian_draft", student_id: "s-9", week_offset: 0 });
});

test("errors carry status; signed out; network", async () => {
    await expect(getWeeklyReport(null)).rejects.toThrow("請先登入");
    fetch.mockResolvedValueOnce(reply(false, 403, async () => ({ error: "無權查看" })));
    await expect(getWeeklyReport(user, { studentId: "x" })).rejects.toMatchObject({ message: "無權查看", status: 403 });
    fetch.mockResolvedValueOnce(reply(false, 500, async () => { throw new SyntaxError("x"); }));
    await expect(getWeeklyReport(user)).rejects.toMatchObject({ message: "每週學習報告暫時無法使用", status: 500 });
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(getWeeklyReport(user)).rejects.toThrow("Failed to fetch");
});
