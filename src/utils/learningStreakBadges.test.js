import { getStreakBadgeState, STREAK_BADGES } from "./learningStreakBadges";

describe("getStreakBadgeState", () => {
    test("badges are ascending and each has an image", () => {
        const days = STREAK_BADGES.map(badge => badge.days);
        expect(days).toEqual([...days].sort((a, b) => a - b));
        STREAK_BADGES.forEach(badge => expect(badge.image).toBeTruthy());
    });

    test.each([undefined, null, {}, { current: NaN, longest: "abc" }, { current: -5, longest: -1 }, { current: Infinity }])(
        "invalid input %p → zero state", streak => {
            expect(getStreakBadgeState(streak)).toEqual({
                current: 0, longest: 0, earned: [], top: null, next: STREAK_BADGES[0], remaining: 3
            });
        }
    );

    test("exact thresholds earn the badge", () => {
        const state = getStreakBadgeState({ current: 3, longest: 3 });
        expect(state.top.days).toBe(3);
        expect(state.next.days).toBe(7);
        expect(state.remaining).toBe(4);
        expect(getStreakBadgeState({ current: 2 }).earned).toEqual([]);
    });

    test("fractions and numeric strings are floored", () => {
        const state = getStreakBadgeState({ current: "6.9", longest: 6.99 });
        expect(state.current).toBe(6);
        expect(state.top.days).toBe(3);
        expect(state.remaining).toBe(1);
    });

    test("broken streak keeps badges from longest, next is based on current", () => {
        const state = getStreakBadgeState({ current: 1, longest: 30 });
        expect(state.earned.map(badge => badge.days)).toEqual([3, 7, 14, 30]);
        expect(state.top.days).toBe(30);
        expect(state.next.days).toBe(3);
        expect(state.remaining).toBe(2);
    });

    test("longest is never below current", () => {
        expect(getStreakBadgeState({ current: 10, longest: 2 }).longest).toBe(10);
    });

    test("all badges earned → no next, remaining 0", () => {
        const state = getStreakBadgeState({ current: 400, longest: 400 });
        expect(state.earned).toHaveLength(STREAK_BADGES.length);
        expect(state.next).toBeNull();
        expect(state.remaining).toBe(0);
    });
});
