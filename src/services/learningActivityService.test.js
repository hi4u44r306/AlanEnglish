import {
    createGuardianNotificationDraft,
    getConversationProgress,
    getTeacherStudentActivity,
    markGuardianNotificationSent,
    recordHeartbeat,
    recordListeningPause,
    recordLoginActivity,
    recordSpeakingAttention,
    recordVideoWatch,
    saveConversationProgress,
    upsertGuardianContact
} from "./learningActivityService";

jest.mock("../components/Pages/supabase-config", () => ({
    supabaseUrl: "https://project.supabase.co",
    supabaseKey: "public-anon-key"
}));

describe("learningActivityService", () => {
    let firebaseUser;
    beforeEach(() => {
        global.fetch = jest.fn().mockResolvedValue({ ok: true, status: 200, json: async () => ({ success: true }) });
        firebaseUser = { uid: "fixture", getIdToken: jest.fn().mockResolvedValue("firebase-id-token") };
    });
    const bodyAt = index => JSON.parse(fetch.mock.calls[index][1].body);

    test("posts to learning-activity with Firebase token and anon key", async () => {
        await recordLoginActivity(firebaseUser);
        const [url, request] = fetch.mock.calls[0];
        expect(url).toBe("https://project.supabase.co/functions/v1/learning-activity");
        expect(request.method).toBe("POST");
        expect(request.headers).toEqual({
            "Content-Type": "application/json",
            Authorization: "Bearer firebase-id-token",
            apikey: "public-anon-key"
        });
        expect(bodyAt(0)).toEqual({ action: "login" });
    });

    test("action payload contracts", async () => {
        await recordHeartbeat(firebaseUser);
        await recordListeningPause(firebaseUser, { reason: "idle", track_id: 3 });
        await recordListeningPause(firebaseUser);
        await recordSpeakingAttention(firebaseUser, { reason: "hidden", question_set_id: 9, mode: "map" });
        await recordVideoWatch(firebaseUser, { phase: "start", video_id: "v1" });
        await getConversationProgress(firebaseUser);
        await getConversationProgress(firebaseUser, "at-the-zoo");
        await saveConversationProgress(firebaseUser, { scenario_key: "s", step: 2 });
        await getTeacherStudentActivity(firebaseUser);
        await upsertGuardianContact(firebaseUser, { student_id: 1, email: "parent@example.test" });
        await createGuardianNotificationDraft(firebaseUser, 4);
        await markGuardianNotificationSent(firebaseUser, 77);

        expect(bodyAt(0)).toEqual({ action: "heartbeat" });
        expect(bodyAt(1)).toEqual({ action: "listening_pause", reason: "idle", track_id: 3 });
        // undefined fields are dropped by JSON.stringify
        expect(bodyAt(2)).toEqual({ action: "listening_pause" });
        expect(bodyAt(3)).toEqual({ action: "speaking_attention", reason: "hidden", question_set_id: 9, mode: "map" });
        expect(bodyAt(4)).toEqual({ action: "video_watch", phase: "start", video_id: "v1" });
        expect(bodyAt(5)).toEqual({ action: "conversation_get", scenario_key: "meet-a-foreigner" });
        expect(bodyAt(6)).toEqual({ action: "conversation_get", scenario_key: "at-the-zoo" });
        expect(bodyAt(7)).toEqual({ action: "conversation_save", scenario_key: "s", step: 2 });
        expect(bodyAt(8)).toEqual({ action: "teacher_dashboard" });
        expect(bodyAt(9)).toEqual({ action: "guardian_upsert", student_id: 1, email: "parent@example.test" });
        expect(bodyAt(10)).toEqual({ action: "notification_draft", student_id: 4 });
        expect(bodyAt(11)).toEqual({ action: "notification_mark_sent", notification_id: 77 });
    });

    test("does not forward role fields from the Firebase user object", async () => {
        await getTeacherStudentActivity({ ...firebaseUser, role: "admin" });
        expect(bodyAt(0)).toEqual({ action: "teacher_dashboard" });
    });

    test("no user → 尚未登入, no request", async () => {
        await expect(recordHeartbeat(null)).rejects.toThrow("尚未登入");
        expect(fetch).not.toHaveBeenCalled();
    });

    test("non-2xx uses server error or fallback", async () => {
        fetch.mockResolvedValueOnce({ ok: false, status: 403, json: async () => ({ error: "只限老師" }) });
        await expect(getTeacherStudentActivity(firebaseUser)).rejects.toThrow("只限老師");
        fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => { throw new SyntaxError("x"); } });
        await expect(recordHeartbeat(firebaseUser)).rejects.toThrow("learning-activity 執行失敗");
    });

    test("2xx with malformed JSON resolves {}; network failure rejects", async () => {
        fetch.mockResolvedValueOnce({ ok: true, status: 200, json: async () => { throw new SyntaxError("x"); } });
        await expect(recordHeartbeat(firebaseUser)).resolves.toEqual({});
        fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
        await expect(recordHeartbeat(firebaseUser)).rejects.toThrow("Failed to fetch");
    });

    test("concurrent heartbeats each send a request", async () => {
        await Promise.all([recordHeartbeat(firebaseUser), recordHeartbeat(firebaseUser)]);
        expect(fetch).toHaveBeenCalledTimes(2);
    });
});
