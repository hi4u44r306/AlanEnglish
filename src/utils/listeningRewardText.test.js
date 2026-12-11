import { listeningRewardText } from "./listeningRewardText";
import { LISTENING_MASTERY_REQUIRED_PLAYS } from "../constants/listeningProgress";
import { REWARD_SHOP_ENABLED } from "../constants/rewardShop";

describe("listeningRewardText", () => {
    test("returns null for missing status or other policy versions", () => {
        expect(listeningRewardText(null)).toBeNull();
        expect(listeningRewardText(undefined)).toBeNull();
        expect(listeningRewardText({})).toBeNull();
        expect(listeningRewardText({ policy_version: 2 })).toBeNull();
        expect(listeningRewardText({ policy_version: "3" })).toBeNull();
    });

    test("assignment progress and completion reward", () => {
        expect(listeningRewardText({ policy_version: 3, source: "assignment", valid_listen_count: 1, required_listens: 3 }))
            .toEqual({ title: "老師指定 1/3 次", detail: "本次計入作業，不另計自主獎勵" });
        const done = listeningRewardText({ policy_version: 3, source: "assignment", valid_listen_count: 3, required_listens: 3, completion_reward_granted: true });
        expect(done.title).toBe("老師指定 3/3 次");
        expect(done.detail).toBe(REWARD_SHOP_ENABLED ? "整份作業完成：+30 XP、+5 AE Points" : "整份作業完成：+30 XP");
    });

    test("reward shop off: no AE Points promised to students", () => {
        if (REWARD_SHOP_ENABLED) return;
        const texts = [
            listeningRewardText({ policy_version: 3, source: "assignment", completion_reward_granted: true }),
            listeningRewardText({ policy_version: 3, mastery_count: 0 })
        ];
        texts.forEach(text => expect(JSON.stringify(text)).not.toMatch(/AE Point/));
    });

    test("mastery already rewarded", () => {
        expect(listeningRewardText({ policy_version: 3, mastery_rewarded: true }).title).toBe("本音檔熟練獎勵已領取");
    });

    test("mastery progress at 0 and at the threshold with/without daily limit", () => {
        const N = LISTENING_MASTERY_REQUIRED_PLAYS;
        expect(listeningRewardText({ policy_version: 3, mastery_count: 0 }).title).toBe(`已聽 0 / ${N} 次`);
        expect(listeningRewardText({ policy_version: 3, mastery_count: 0, limit_reached: true }).detail)
            .toMatch(new RegExp(`^累計 ${N} 次可得 10 XP`));
        expect(listeningRewardText({ policy_version: 3, mastery_count: N - 1, limit_reached: true }).detail)
            .toMatch(/^累計/);
        expect(listeningRewardText({ policy_version: 3, mastery_count: N, limit_reached: true }).detail)
            .toBe("今日已領滿 3 檔，保留進度；隔天再有效聽一次即可領取");
        expect(listeningRewardText({ policy_version: 3, mastery_count: N, limit_reached: false }).detail).toMatch(/^累計/);
    });
});
