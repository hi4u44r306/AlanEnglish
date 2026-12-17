import * as commerce from "./commerceService";

jest.mock("../components/Pages/supabase-config", () => ({ supabaseUrl: "https://project.supabase.co", supabaseKey: "public-anon-key" }));

const reply = (ok, status, json) => ({ ok, status, json });
const body = () => JSON.parse(fetch.mock.calls[0][1].body);
const headers = () => fetch.mock.calls[0][1].headers;
let user;
beforeEach(() => {
    global.fetch = jest.fn().mockResolvedValue(reply(true, 200, async () => ({ ok: 1 })));
    user = { uid: "fixture-user", role: "admin", learner_type: "academy_student", getIdToken: jest.fn().mockResolvedValue("id-token") };
});

test("public package and placement calls work anonymously and add the token when signed in", async () => {
    await commerce.loadMaterialPackages(null);
    expect(headers()).toEqual({ "Content-Type": "application/json", apikey: "public-anon-key" });
    expect(body()).toEqual({ action: "packages" });
    fetch.mockClear();
    await commerce.loadPlacementAssessment(user);
    expect(headers().Authorization).toBe("Bearer id-token");
    expect(body()).toEqual({ action: "placement_assessment" });
    fetch.mockClear();
    await commerce.submitPlacementAssessment({ q1: "a" }, "assess-1", user);
    expect(body()).toEqual({ action: "submit_placement", assessment_id: "assess-1", answers: { q1: "a" } });
});

test.each([
    [u => commerce.loadStudentCommerceProfile(u), { action: "student_profile" }],
    [u => commerce.loadCommerceAdmin(u), { action: "staff_bootstrap" }],
    [u => commerce.previewClassMaterials(u, { class_code: "E1" }), { action: "preview_class_materials", class_code: "E1" }],
    [u => commerce.saveClassMaterials(u, { class_code: "E1", confirmed: false }), { action: "save_class_materials", class_code: "E1", confirmed: true }],
    [u => commerce.previewCurrentClassMaterials(u, { class_code: "E3" }), { action: "preview_current_class_materials", class_code: "E3" }],
    [u => commerce.correctCurrentClassMaterials(u, { class_code: "E3" }), { action: "correct_current_class_materials", class_code: "E3", confirmed: true }],
    [u => commerce.saveMaterialPackage(u, { name: "P" }), { action: "save_package", name: "P" }],
    [u => commerce.publishMaterialPackage(u, 3), { action: "publish_package", id: 3 }],
    [u => commerce.discontinueMaterialPackage(u, 3), { action: "discontinue_package", id: 3 }],
    [u => commerce.grantStudentBook(u, "s-1", 8), { action: "grant_book", student_id: "s-1", book_id: 8 }],
    [u => commerce.loadStudentLifecycle(u, "s-1"), { action: "student_detail", student_id: "s-1" }],
    [u => commerce.previewDeparture(u, "s-1", "2026-12-31"), { action: "departure_preview", student_id: "s-1", effective_date: "2026-12-31" }],
    [u => commerce.scheduleDeparture(u, "s-1", "2026-12-31", "move"), { action: "schedule_departure", student_id: "s-1", effective_date: "2026-12-31", reason: "move", confirmed: true }],
    [u => commerce.cancelDeparture(u, "s-1"), { action: "cancel_departure", student_id: "s-1" }],
    [u => commerce.restoreStudent(u, "s-1"), { action: "restore_student", student_id: "s-1" }],
    [u => commerce.processDeparture(u, "s-1"), { action: "process_departure", student_id: "s-1" }]
])("authenticated commerce-manager payload %#", async (call, expected) => {
    await call(user);
    expect(fetch.mock.calls[0][0]).toBe("https://project.supabase.co/functions/v1/commerce-manager");
    expect(headers().Authorization).toBe("Bearer id-token");
    expect(body()).toEqual(expected);
    // The caller's own role / learner type is never forwarded as a trusted field.
    expect(body()).not.toHaveProperty("role");
    expect(body()).not.toHaveProperty("learner_type");
});

test("staff actions refuse to run signed out; errors keep status and code", async () => {
    await expect(commerce.loadCommerceAdmin(null)).rejects.toThrow("請先登入");
    expect(fetch).not.toHaveBeenCalled();
    fetch.mockResolvedValueOnce(reply(false, 403, async () => ({ error: "權限不足", code: "forbidden" })));
    await expect(commerce.grantStudentBook(user, "s", 1)).rejects.toMatchObject({ message: "權限不足", status: 403, code: "forbidden" });
    fetch.mockResolvedValueOnce(reply(false, 502, async () => { throw new SyntaxError("html"); }));
    await expect(commerce.loadMaterialPackages()).rejects.toMatchObject({ message: "commerce-manager 服務暫時無法使用", status: 502 });
    fetch.mockRejectedValueOnce(new TypeError("Failed to fetch"));
    await expect(commerce.loadStudentCommerceProfile(user)).rejects.toThrow("Failed to fetch");
});
