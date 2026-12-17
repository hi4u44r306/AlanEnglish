import { completeTourProgress, getTourProgress } from "./tourService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const body = () => JSON.parse(fetch.mock.calls[0][1].body);
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ completed: false })));
    user = { uid: "fixture", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

test("get and complete send tour key and default version 1 with the Firebase token", async () => {
    await getTourProgress(user, "student-home");
    expect(fetch.mock.calls[0][0]).toBe("https://project.supabase.co/functions/v1/tour-progress");
    expect(fetch.mock.calls[0][1].headers).toEqual({ "Content-Type": "application/json", Authorization: "Bearer id-token", apikey: "public-anon-key" });
    expect(body()).toEqual({ action: "get", tour_key: "student-home", tour_version: 1 });
    fetch.mockClear();
    await completeTourProgress(user, "student-home", 3);
    expect(body()).toEqual({ action: "complete", tour_key: "student-home", tour_version: 3 });
});

test("signed out rejects without a request", async () => {
    await expect(getTourProgress(null, "x")).rejects.toThrow("尚未登入");
    expect(fetch).not.toHaveBeenCalled();
});

test("errors and malformed JSON", async () => {
    fetch.mockResolvedValueOnce(reply(false, 400, async () => ({ error: "未知的導覽" })));
    await expect(getTourProgress(user, "x")).rejects.toThrow("未知的導覽");
    fetch.mockResolvedValueOnce(reply(false, 500, async () => { throw new SyntaxError("x"); }));
    await expect(completeTourProgress(user, "x")).rejects.toThrow("導覽服務執行失敗");
    fetch.mockResolvedValueOnce(reply(true, 200, async () => { throw new SyntaxError("x"); }));
    await expect(completeTourProgress(user, "x")).resolves.toEqual({});
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(getTourProgress(user, "x")).rejects.toThrow("Failed to fetch");
});
