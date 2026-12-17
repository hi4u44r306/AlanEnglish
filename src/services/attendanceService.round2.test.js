import {
    ATTENDANCE_STATUS_OPTIONS, completeMakeupItem, deleteVideoSegment, getAttendanceBootstrap, getClassSchedule,
    getClassSession, getMakeupOverview, getStudentMakeups, needsMakeup, saveClassSession, saveVideoSegment
} from "./attendanceService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const body = (index = 0) => JSON.parse(fetch.mock.calls[index][1].body);
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ success: true })));
    user = { uid: "fixture-teacher", role: "admin", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

test("every action goes to attendance-manager with the Firebase ID token", async () => {
    await getAttendanceBootstrap(user);
    const [url, request] = fetch.mock.calls[0];
    expect(url).toBe("https://project.supabase.co/functions/v1/attendance-manager");
    expect(request.headers).toEqual({ "Content-Type": "application/json", Authorization: "Bearer id-token", apikey: "public-anon-key" });
    expect(body()).toEqual({ action: "teacher_bootstrap" });
});

test.each([
    [() => getClassSession(user, "E3", "2026-10-13"), { action: "teacher_session", class_code: "E3", session_date: "2026-10-13" }],
    [() => saveClassSession(user, { class_code: "E1", records: [] }), { action: "save_session", class_code: "E1", records: [] }],
    [() => getMakeupOverview(user, "E5"), { action: "teacher_makeup_overview", class_code: "E5" }],
    [() => getClassSchedule(user, "E7", "2026-10-12"), { action: "class_schedule", class_code: "E7", week_start: "2026-10-12" }],
    [() => saveVideoSegment(user, { url: "u", start: 1 }), { action: "save_video_segment", url: "u", start: 1 }],
    [() => deleteVideoSegment(user, 9), { action: "delete_video_segment", id: 9 }],
    [() => getStudentMakeups(user), { action: "student_makeups" }],
    [() => completeMakeupItem(user, 4), { action: "complete_makeup_item", item_id: 4 }]
])("payload %#", async (call, expected) => {
    await call();
    expect(body()).toEqual(expected);
    expect(JSON.stringify(body())).not.toMatch(/"role"|learner_type/);
});

test("student makeup request does not carry a student id chosen by the client", async () => {
    await getStudentMakeups(user);
    expect(body()).not.toHaveProperty("student_id");
});

test("needsMakeup only for absent and leave", () => {
    expect(ATTENDANCE_STATUS_OPTIONS.map(option => option.value)).toEqual(["present", "late", "leave", "absent"]);
    expect(["present", "late", "leave", "absent", undefined].map(needsMakeup)).toEqual([false, false, true, true, false]);
});

test("not signed in, non-2xx, malformed JSON and network failure", async () => {
    await expect(getAttendanceBootstrap(null)).rejects.toThrow("請先登入");
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce(reply(false, 403, async () => ({ error: "沒有這個班級的權限" })));
    await expect(getMakeupOverview(user, "E1")).rejects.toMatchObject({ message: "沒有這個班級的權限", status: 403 });
    fetch.mockResolvedValueOnce(reply(false, 500, async () => { throw new SyntaxError("bad"); }));
    await expect(getMakeupOverview(user, "E1")).rejects.toThrow("attendance-manager 服務暫時無法使用");
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(getStudentMakeups(user)).rejects.toThrow("Failed to fetch");
});

test("concurrent duplicate calls are independent requests", async () => {
    const results = await Promise.all([completeMakeupItem(user, 1), completeMakeupItem(user, 1)]);
    expect(results).toEqual([{ success: true }, { success: true }]);
    expect(fetch).toHaveBeenCalledTimes(2);
});
