import { sendBrandedPasswordResetEmail, sendBrandedVerificationEmail } from "./authEmailService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const request = () => fetch.mock.calls[0][1];
beforeEach(() => { global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ success: true }))); });

test("verification mail uses a freshly refreshed Firebase token", async () => {
    const user = { uid: "fixture", getIdToken: jest.fn().mockResolvedValue("fresh-token") };
    await sendBrandedVerificationEmail(user);
    expect(user.getIdToken).toHaveBeenCalledWith(true);
    expect(fetch.mock.calls[0][0]).toBe("https://project.supabase.co/functions/v1/auth-email");
    expect(request().headers).toEqual({ "Content-Type": "application/json", apikey: "public-anon-key", Authorization: "Bearer fresh-token" });
    expect(JSON.parse(request().body)).toEqual({ action: "send_verification", continue_path: "/student/membership" });
});

test("verification mail keeps a custom continue path", async () => {
    await sendBrandedVerificationEmail({ getIdToken: async () => "t" }, "/student/dashboard");
    expect(JSON.parse(request().body).continue_path).toBe("/student/dashboard");
});

test("password reset is anonymous and normalises the email", async () => {
    await sendBrandedPasswordResetEmail("  Parent@Example.TEST ");
    expect(request().headers).not.toHaveProperty("Authorization");
    expect(JSON.parse(request().body)).toEqual({ action: "send_password_reset", email: "parent@example.test" });
});

test("password reset with no email sends an empty string instead of crashing", async () => {
    await sendBrandedPasswordResetEmail(undefined);
    expect(JSON.parse(request().body).email).toBe("");
});

test("errors keep the server message and status; malformed JSON falls back", async () => {
    fetch.mockResolvedValueOnce(reply(false, 429, async () => ({ error: "請稍後再寄" })));
    await expect(sendBrandedPasswordResetEmail("a@b.test")).rejects.toMatchObject({ message: "請稍後再寄", status: 429 });
    fetch.mockResolvedValueOnce(reply(false, 500, async () => { throw new SyntaxError("x"); }));
    await expect(sendBrandedPasswordResetEmail("a@b.test")).rejects.toMatchObject({ message: "Email 服務暫時無法使用", status: 500 });
    fetch.mockRejectedValueOnce(new TypeError("offline"));
    await expect(sendBrandedPasswordResetEmail("a@b.test")).rejects.toThrow("offline");
});
