import { callEdgeFunction } from "./edgeFunctionClient";
import { invalidateStaffPageCache } from "./staffPageCache";
import {
    archiveManagedAccount,
    confirmGuardianEmailVerification,
    generateActivationCodes,
    getMembershipProfile,
    getStudentNotifications,
    markAllStudentNotificationsRead,
    markStudentNotificationRead,
    redeemActivationCode,
    requestGuardianEmailVerification,
    restoreManagedAccount,
    setGuardianEmail,
    setMembershipStatus,
    updateManagedAccount,
    updateStudentProfile
} from "./membershipService";

jest.mock("./edgeFunctionClient", () => ({ callEdgeFunction: jest.fn() }));
jest.mock("./staffPageCache", () => ({ invalidateStaffPageCache: jest.fn() }));

describe("membershipService", () => {
    const user = { uid: "fixture-uid" };
    beforeEach(() => {
        callEdgeFunction.mockReset().mockResolvedValue({ success: true });
        invalidateStaffPageCache.mockReset();
    });

    test("payload contracts go to membership-manager", async () => {
        await getMembershipProfile(user);
        await requestGuardianEmailVerification(user, "parent@example.test");
        await confirmGuardianEmailVerification(user, "req-1", "123456");
        await setGuardianEmail(user, { studentId: 2, newEmail: "a@example.test", confirmEmail: "a@example.test", reason: "更正" });
        await getStudentNotifications(user);
        await markStudentNotificationRead(user, 8);
        await redeemActivationCode(user, "TEST-CODE");
        await archiveManagedAccount(user, 5);
        await restoreManagedAccount(user, 5);

        expect(callEdgeFunction.mock.calls.map(call => call[2])).toEqual([
            { action: "profile" },
            { action: "request_guardian_email_verification", guardian_email: "parent@example.test" },
            { action: "confirm_guardian_email_verification", request_id: "req-1", code: "123456" },
            { action: "admin_set_guardian_email", student_id: 2, new_email: "a@example.test", confirm_email: "a@example.test", reason: "更正" },
            { action: "notifications" },
            { action: "mark_notification_read", notification_id: 8 },
            { action: "redeem_code", code: "TEST-CODE" },
            { action: "archive_account", id: 5, reason: "" },
            { action: "restore_account", id: 5 }
        ]);
        callEdgeFunction.mock.calls.forEach(call => {
            expect(call[0]).toBe("membership-manager");
            expect(call[1]).toBe(user);
        });
    });

    test("mark all read uses notification-manager", async () => {
        await markAllStudentNotificationsRead(user);
        expect(callEdgeFunction).toHaveBeenCalledWith("notification-manager", user, { action: "mark_all_read" });
        expect(invalidateStaffPageCache).not.toHaveBeenCalled();
    });

    test("staff display writes invalidate the staff cache for this user after success", async () => {
        await updateManagedAccount(user, { id: 1, nickname: "Amy" });
        await archiveManagedAccount(user, 1, "退班");
        await restoreManagedAccount(user, 1);
        await setMembershipStatus(user, { id: 1, status: "active" });
        await updateStudentProfile(user, { nickname: "A" });
        expect(invalidateStaffPageCache).toHaveBeenCalledTimes(5);
        expect(invalidateStaffPageCache).toHaveBeenCalledWith("fixture-uid");
    });

    test("reads and non-display writes do not invalidate the cache", async () => {
        await getMembershipProfile(user);
        await redeemActivationCode(user, "X");
        await generateActivationCodes(user, { count: 1 });
        expect(invalidateStaffPageCache).not.toHaveBeenCalled();
    });

    test("failed write does not invalidate the cache and rethrows", async () => {
        callEdgeFunction.mockRejectedValueOnce(Object.assign(new Error("無權限"), { status: 403 }));
        await expect(updateManagedAccount(user, { id: 1 })).rejects.toMatchObject({ message: "無權限", status: 403 });
        expect(invalidateStaffPageCache).not.toHaveBeenCalled();
    });

    test("missing user still delegates to the edge client (which rejects)", async () => {
        callEdgeFunction.mockRejectedValueOnce(new Error("請先登入 Alan English"));
        await expect(updateManagedAccount(null, {})).rejects.toThrow("請先登入");
        expect(invalidateStaffPageCache).not.toHaveBeenCalled();
    });
});
