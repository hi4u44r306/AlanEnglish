import { callEdgeFunction } from "./edgeFunctionClient";
import {
    getLearningDashboard,
    getLevelAdminCatalog,
    getPromotionExam,
    setStudentLevel,
    submitPromotionExam,
    updateBookLevel,
    updatePromotionExam
} from "./learningProgressService";

jest.mock("./edgeFunctionClient", () => ({ callEdgeFunction: jest.fn() }));

describe("learningProgressService", () => {
    const user = { uid: "fixture" };
    beforeEach(() => callEdgeFunction.mockReset().mockResolvedValue({ success: true }));

    test("action payload contracts", async () => {
        await getLearningDashboard(user);
        await getPromotionExam(user, 3);
        await submitPromotionExam(user, 3, ["A", "C"]);
        await getLevelAdminCatalog(user);
        await updateBookLevel(user, 10, 2);
        await setStudentLevel(user, 5, 2);
        await updatePromotionExam(user, { exam_id: 3, title: "T", passing_score: 80 });
        await updatePromotionExam(user);

        const bodies = callEdgeFunction.mock.calls.map(call => {
            expect(call[0]).toBe("learning-progress");
            expect(call[1]).toBe(user);
            return call[2];
        });
        expect(bodies).toEqual([
            { action: "dashboard" },
            { action: "exam", exam_id: 3 },
            { action: "submit_exam", exam_id: 3, answers: ["A", "C"] },
            { action: "admin_catalog" },
            { action: "admin_update_book_level", book_id: 10, level_id: 2 },
            { action: "admin_set_student_level", student_id: 5, level_id: 2 },
            { action: "admin_update_exam", exam_id: 3, title: "T", passing_score: 80 },
            { action: "admin_update_exam" }
        ]);
    });

    test("submitting an exam never sends a score", async () => {
        await submitPromotionExam(user, 1, []);
        expect(Object.keys(callEdgeFunction.mock.calls[0][2]).sort()).toEqual(["action", "answers", "exam_id"]);
    });

    test("errors propagate", async () => {
        callEdgeFunction.mockRejectedValueOnce(new Error("只限管理員"));
        await expect(setStudentLevel(user, 1, 1)).rejects.toThrow("只限管理員");
    });
});
