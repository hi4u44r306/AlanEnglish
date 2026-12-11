import {
    getBookPlaybackProgress,
    getDashboardStats,
    getRecentListening,
    recordTrackPlay,
    startListeningSession
} from "./listeningService";

jest.mock("../components/Pages/supabase-config", () => ({
    supabaseUrl: "https://project.supabase.co",
    supabaseKey: "public-anon-key"
}));

const okResponse = (payload = { success: true }) => ({
    ok: true,
    status: 200,
    json: async () => payload
});

describe("listeningService", () => {
    let firebaseUser;

    beforeEach(() => {
        global.fetch = jest.fn().mockResolvedValue(okResponse());
        firebaseUser = { uid: "fixture-uid", getIdToken: jest.fn().mockResolvedValue("firebase-id-token") };
    });

    const lastBody = () => JSON.parse(fetch.mock.calls[fetch.mock.calls.length - 1][1].body);

    test("uses the Firebase ID token, anon apikey and POST to the named function", async () => {
        await getDashboardStats(firebaseUser);
        const [url, request] = fetch.mock.calls[0];
        expect(url).toBe("https://project.supabase.co/functions/v1/get-dashboard-stats");
        expect(request.method).toBe("POST");
        expect(request.headers).toEqual({
            "Content-Type": "application/json",
            Authorization: "Bearer firebase-id-token",
            apikey: "public-anon-key"
        });
        expect(JSON.parse(request.body)).toEqual({});
        expect(firebaseUser.getIdToken).toHaveBeenCalledTimes(1);
    });

    test("never forwards client-side role or student identity", async () => {
        const spoofedUser = { ...firebaseUser, role: "admin", student_id: 999, learner_type: "academy_student" };
        await recordTrackPlay(spoofedUser, 7, { covered_seconds: 100 });
        const body = lastBody();
        expect(body).toEqual({ track_id: 7, action: "complete", listening_session: { covered_seconds: 100 } });
        expect(JSON.stringify(body)).not.toMatch(/admin|student_id|learner_type|role/);
    });

    test("payload contracts for every listening action", async () => {
        await getBookPlaybackProgress(firebaseUser, 12);
        expect(fetch.mock.calls[0][0]).toMatch(/\/get-playback-progress$/);
        expect(lastBody()).toEqual({ book_id: 12 });

        await getRecentListening(firebaseUser);
        expect(fetch.mock.calls[1][0]).toMatch(/\/get-playback-progress$/);
        expect(lastBody()).toEqual({ action: "recent_tracks" });

        await startListeningSession(firebaseUser, 7, 183.5);
        expect(fetch.mock.calls[2][0]).toMatch(/\/record-play$/);
        expect(lastBody()).toEqual({ track_id: 7, action: "start", duration_seconds: 183.5 });

        await recordTrackPlay(firebaseUser, 7);
        expect(lastBody()).toEqual({ track_id: 7, action: "complete", listening_session: {} });
    });

    test("returns parsed JSON on success", async () => {
        fetch.mockResolvedValueOnce(okResponse({ session_id: "s-1" }));
        await expect(startListeningSession(firebaseUser, 1, 60)).resolves.toEqual({ session_id: "s-1" });
    });

    test("throws 尚未登入 without calling fetch when there is no user", async () => {
        await expect(getDashboardStats(null)).rejects.toThrow("尚未登入");
        await expect(recordTrackPlay(undefined, 1)).rejects.toThrow("尚未登入");
        expect(fetch).not.toHaveBeenCalled();
    });

    test("non-2xx uses server error message and keeps status", async () => {
        fetch.mockResolvedValueOnce({ ok: false, status: 403, json: async () => ({ error: "沒有權限" }) });
        await expect(recordTrackPlay(firebaseUser, 1)).rejects.toMatchObject({ message: "沒有權限", status: 403 });
    });

    test("non-2xx with malformed JSON falls back to function-specific message", async () => {
        fetch.mockResolvedValueOnce({ ok: false, status: 502, json: async () => { throw new SyntaxError("bad"); } });
        await expect(startListeningSession(firebaseUser, 1, 10)).rejects.toMatchObject({
            message: "record-play 執行失敗",
            status: 502
        });
    });

    test("non-2xx with null JSON body still throws the fallback message", async () => {
        fetch.mockResolvedValueOnce({ ok: false, status: 500, json: async () => null });
        await expect(getDashboardStats(firebaseUser)).rejects.toThrow("get-dashboard-stats 執行失敗");
    });

    test("2xx with malformed/empty JSON resolves to an empty object", async () => {
        fetch.mockResolvedValueOnce({ ok: true, status: 204, json: async () => { throw new SyntaxError("Unexpected end"); } });
        await expect(getDashboardStats(firebaseUser)).resolves.toEqual({});
    });

    test("network failure propagates", async () => {
        fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
        await expect(recordTrackPlay(firebaseUser, 1)).rejects.toThrow("Failed to fetch");
    });

    test("token failure propagates and nothing is sent", async () => {
        firebaseUser.getIdToken.mockRejectedValueOnce(new Error("token expired"));
        await expect(startListeningSession(firebaseUser, 1, 10)).rejects.toThrow("token expired");
        expect(fetch).not.toHaveBeenCalled();
    });

    test("concurrent duplicate calls each send one request (server owns idempotency)", async () => {
        fetch
            .mockResolvedValueOnce(okResponse({ session_id: "a" }))
            .mockResolvedValueOnce(okResponse({ session_id: "b" }));
        const results = await Promise.all([
            startListeningSession(firebaseUser, 5, 60),
            startListeningSession(firebaseUser, 5, 60)
        ]);
        expect(results).toEqual([{ session_id: "a" }, { session_id: "b" }]);
        expect(fetch).toHaveBeenCalledTimes(2);
        expect(fetch.mock.calls[0][1].body).toBe(fetch.mock.calls[1][1].body);
    });

    test("one failing concurrent recordTrackPlay does not affect the other", async () => {
        fetch
            .mockResolvedValueOnce({ ok: false, status: 409, json: async () => ({ error: "已計入" }) })
            .mockResolvedValueOnce(okResponse({ counted: true }));
        const results = await Promise.allSettled([
            recordTrackPlay(firebaseUser, 5, { session_id: "x" }),
            recordTrackPlay(firebaseUser, 5, { session_id: "x" })
        ]);
        expect(results[0]).toMatchObject({ status: "rejected", reason: { message: "已計入", status: 409 } });
        expect(results[1]).toEqual({ status: "fulfilled", value: { counted: true } });
    });
});
