import { microphoneIssue } from "./microphoneIssue";

describe("microphoneIssue", () => {
    test("phase overrides cause", () => {
        expect(microphoneIssue({ name: "NotAllowedError" }, "interrupted")).toMatchObject({ kind: "interrupted", retry: "重新錄製" });
        expect(microphoneIssue(null, "paused")).toMatchObject({ kind: "paused", retry: "重新開啟麥克風" });
    });

    test.each(["NotAllowedError", "PermissionDeniedError", "SecurityError"])("%s → permission", name => {
        expect(microphoneIssue({ name }).kind).toBe("permission");
    });

    test.each(["NotFoundError", "DevicesNotFoundError"])("%s → missing", name => {
        expect(microphoneIssue({ name }).kind).toBe("missing");
    });

    test("NotSupportedError → unsupported with no retry", () => {
        expect(microphoneIssue({ name: "NotSupportedError" })).toMatchObject({ kind: "unsupported", retry: null });
    });

    test("unknown / missing cause → unavailable", () => {
        [undefined, null, {}, new Error("x"), { name: "NotReadableError" }, "NotAllowedError"].forEach(cause => {
            expect(microphoneIssue(cause)).toMatchObject({ kind: "unavailable", retry: "重新檢查" });
        });
    });

    test("every result has title and message", () => {
        ["opening", "interrupted", "paused"].forEach(phase => {
            const issue = microphoneIssue({ name: "NotFoundError" }, phase);
            expect(issue.title).toBeTruthy();
            expect(issue.message).toBeTruthy();
        });
    });
});
