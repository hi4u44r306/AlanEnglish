import { getGuardianEmailStatus, sendGuardianReport, sendGuardianReportBatch } from "./guardianEmailService";
import { confirmWeeklyUnsubscribe, listWeeklyOptOuts, previewWeeklyUnsubscribe, reenableWeeklyReport } from "./guardianWeeklyUnsubscribeService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const call = () => ({ url: fetch.mock.calls[0][0], headers: fetch.mock.calls[0][1].headers, body: JSON.parse(fetch.mock.calls[0][1].body) });
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ ok: 1 })));
    user = { uid: "fixture-teacher", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

describe("guardian-email", () => {
    test("status / send_one / send_batch payloads with default week offset", async () => {
        await getGuardianEmailStatus(user);
        expect(call()).toMatchObject({ url: "https://project.supabase.co/functions/v1/guardian-email", body: { action: "status" } });
        expect(call().headers.Authorization).toBe("Bearer id-token");
        fetch.mockClear();
        await sendGuardianReport(user, "s-1");
        expect(call().body).toEqual({ action: "send_one", student_id: "s-1", week_offset: 0 });
        fetch.mockClear();
        await sendGuardianReportBatch(user, -1);
        expect(call().body).toEqual({ action: "send_batch", week_offset: -1 });
    });

    test("signed out and server errors", async () => {
        await expect(sendGuardianReportBatch(null)).rejects.toThrow("請先登入");
        fetch.mockResolvedValueOnce(reply(false, 429, async () => ({ error: "今天已寄過" })));
        await expect(sendGuardianReport(user, "s-1")).rejects.toMatchObject({ message: "今天已寄過", status: 429 });
    });
});

describe("guardian-weekly-unsubscribe", () => {
    const link = { s: "s-1", e: "1790000000", t: "signature-fixture" };

    test("preview and confirm are anonymous and forward only the signed link", async () => {
        await previewWeeklyUnsubscribe(link);
        expect(call().url).toBe("https://project.supabase.co/functions/v1/guardian-weekly-unsubscribe");
        expect(call().headers).not.toHaveProperty("Authorization");
        expect(call().body).toEqual({ action: "preview", ...link });
        fetch.mockClear();
        await confirmWeeklyUnsubscribe(link);
        expect(call().body).toEqual({ action: "confirm", ...link });
    });

    test("admin list and re-enable carry the Firebase token", async () => {
        await listWeeklyOptOuts(user);
        expect(call().headers.Authorization).toBe("Bearer id-token");
        expect(call().body).toEqual({ action: "admin_list" });
        fetch.mockClear();
        await reenableWeeklyReport(user, "s-2");
        expect(call().body).toEqual({ action: "admin_reenable", student_id: "s-2" });
    });

    test("expired link shows the server message; malformed JSON falls back", async () => {
        fetch.mockResolvedValueOnce(reply(false, 410, async () => ({ error: "連結已過期", code: "expired" })));
        await expect(confirmWeeklyUnsubscribe(link)).rejects.toMatchObject({ message: "連結已過期", status: 410, code: "expired" });
        fetch.mockResolvedValueOnce(reply(false, 500, async () => { throw new SyntaxError("x"); }));
        await expect(previewWeeklyUnsubscribe(link)).rejects.toThrow("guardian-weekly-unsubscribe 服務暫時無法使用");
    });
});
