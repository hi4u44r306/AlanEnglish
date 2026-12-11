import { formatResetCountdown, getNextTaipeiDailyResetAt, getNextTaipeiMonthlyResetAt } from "./quotaResetCountdown";

const utc = iso => Date.parse(iso);

describe("getNextTaipeiDailyResetAt", () => {
    test("mid-day Taipei resets at next Taipei midnight (16:00 UTC)", () => {
        // 2026-12-11 10:00 Taipei = 02:00 UTC
        expect(getNextTaipeiDailyResetAt(utc("2026-12-11T02:00:00Z"))).toBe(utc("2026-12-11T16:00:00Z"));
    });

    test("UTC date differs from Taipei date late in the UTC day", () => {
        // 2026-12-11 20:00 UTC = 2026-12-12 04:00 Taipei → next reset 12-13 00:00 Taipei
        expect(getNextTaipeiDailyResetAt(utc("2026-12-11T20:00:00Z"))).toBe(utc("2026-12-12T16:00:00Z"));
    });

    test("exactly at Taipei midnight the next reset is a full day later", () => {
        expect(getNextTaipeiDailyResetAt(utc("2026-12-11T16:00:00Z"))).toBe(utc("2026-12-12T16:00:00Z"));
        expect(getNextTaipeiDailyResetAt(utc("2026-12-11T15:59:59.999Z"))).toBe(utc("2026-12-11T16:00:00Z"));
    });

    test("year boundary and leap day", () => {
        expect(getNextTaipeiDailyResetAt(utc("2026-12-31T10:00:00Z"))).toBe(utc("2026-12-31T16:00:00Z"));
        expect(getNextTaipeiDailyResetAt(utc("2028-02-28T17:00:00Z"))).toBe(utc("2028-02-29T16:00:00Z"));
    });

    test("result does not depend on the machine time zone (uses UTC math only)", () => {
        const now = utc("2026-06-30T23:30:00Z");
        const result = getNextTaipeiDailyResetAt(now);
        expect(result).toBe(utc("2026-07-01T16:00:00Z"));
        expect(result).toBeGreaterThan(now);
        expect(result - now).toBeLessThanOrEqual(24 * 3600 * 1000);
    });

    test("NaN timestamp yields NaN", () => {
        expect(getNextTaipeiDailyResetAt(NaN)).toBeNaN();
    });
});

describe("getNextTaipeiMonthlyResetAt", () => {
    test("resets on the 1st of next Taipei month", () => {
        expect(getNextTaipeiMonthlyResetAt(utc("2026-12-11T02:00:00Z"))).toBe(utc("2026-12-31T16:00:00Z"));
    });

    test("last UTC evening of a month is already next month in Taipei", () => {
        // 2026-11-30 17:00 UTC = 2026-12-01 01:00 Taipei → next reset 2027-01-01 Taipei
        expect(getNextTaipeiMonthlyResetAt(utc("2026-11-30T17:00:00Z"))).toBe(utc("2026-12-31T16:00:00Z"));
        expect(getNextTaipeiMonthlyResetAt(utc("2026-11-30T15:59:59Z"))).toBe(utc("2026-11-30T16:00:00Z"));
    });

    test("February in leap and non-leap years", () => {
        expect(getNextTaipeiMonthlyResetAt(utc("2028-02-15T00:00:00Z"))).toBe(utc("2028-02-29T16:00:00Z"));
        expect(getNextTaipeiMonthlyResetAt(utc("2027-02-15T00:00:00Z"))).toBe(utc("2027-02-28T16:00:00Z"));
    });
});

describe("formatResetCountdown", () => {
    test("formats hh:mm:ss under a day", () => {
        expect(formatResetCountdown(0)).toBe("00:00:00");
        expect(formatResetCountdown(999)).toBe("00:00:00");
        expect(formatResetCountdown(1000)).toBe("00:00:01");
        expect(formatResetCountdown(3661 * 1000)).toBe("01:01:01");
        expect(formatResetCountdown(86399 * 1000)).toBe("23:59:59");
    });

    test("adds days at and above 24h", () => {
        expect(formatResetCountdown(86400 * 1000)).toBe("1 天 00:00:00");
        expect(formatResetCountdown((20 * 86400 + 5) * 1000)).toBe("20 天 00:00:05");
    });

    test("negative clamps to zero", () => {
        expect(formatResetCountdown(-5000)).toBe("00:00:00");
    });

    test("regression: NaN / undefined / Infinity show 00:00:00 instead of NaN text", () => {
        expect(formatResetCountdown(NaN)).toBe("00:00:00");
        expect(formatResetCountdown(undefined)).toBe("00:00:00");
        expect(formatResetCountdown(null)).toBe("00:00:00");
        expect(formatResetCountdown(Infinity)).toBe("00:00:00");
    });

    test("ticks down correctly with fake timers at a fixed date", () => {
        jest.useFakeTimers();
        jest.setSystemTime(new Date("2026-12-11T15:59:58Z"));
        try {
            const reset = getNextTaipeiDailyResetAt(Date.now());
            expect(formatResetCountdown(reset - Date.now())).toBe("00:00:02");
            jest.advanceTimersByTime(2000);
            expect(formatResetCountdown(reset - Date.now())).toBe("00:00:00");
            expect(formatResetCountdown(getNextTaipeiDailyResetAt(Date.now()) - Date.now())).toBe("1 天 00:00:00");
        } finally {
            jest.useRealTimers();
        }
    });
});
