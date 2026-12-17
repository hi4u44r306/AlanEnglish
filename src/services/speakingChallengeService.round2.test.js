import {
    completeAlphabetIntroListen, completeSpeakingChallengeQuestion, getSpeakingAlphabetCostUsage, getSpeakingChallengeSet,
    prefetchSpeakingChallengeSet, startAlphabetIntroListen
} from "./speakingChallengeService";
import { callEdgeFunction } from "./edgeFunctionClient";
import { invalidateStudentPageCache } from "./studentPageCache";

jest.mock("./edgeFunctionClient", () => ({ callEdgeFunction: jest.fn() }));
jest.mock("./studentPageCache", () => ({ invalidateStudentPageCache: jest.fn() }));

beforeEach(() => { jest.clearAllMocks(); jest.restoreAllMocks(); callEdgeFunction.mockResolvedValue({ ok: 1 }); });

test("completing a question or the alphabet intro invalidates that student's page cache", async () => {
    const user = { uid: "s-1" };
    await completeSpeakingChallengeQuestion(user, 1, 2);
    await completeAlphabetIntroListen(user, 1, "listen-1");
    expect(invalidateStudentPageCache).toHaveBeenCalledTimes(2);
    expect(invalidateStudentPageCache).toHaveBeenCalledWith("s-1");
    expect(callEdgeFunction).toHaveBeenLastCalledWith("speaking-challenge", user, { action: "complete_alphabet_intro_listen", question_set_id: 1, listen_session_id: "listen-1" });
});

test("read-only actions do not invalidate the cache", async () => {
    const user = { uid: "s-1" };
    await getSpeakingAlphabetCostUsage(user);
    await startAlphabetIntroListen(user, 3);
    expect(invalidateStudentPageCache).not.toHaveBeenCalled();
    expect(callEdgeFunction).toHaveBeenLastCalledWith("speaking-challenge", user, { action: "start_alphabet_intro_listen", question_set_id: 3 });
});

test("a failed completion does not invalidate the cache and rethrows", async () => {
    callEdgeFunction.mockRejectedValueOnce(new Error("offline"));
    await expect(completeSpeakingChallengeQuestion({ uid: "s-1" }, 1, 2)).rejects.toThrow("offline");
    expect(invalidateStudentPageCache).not.toHaveBeenCalled();
});

test("prefetch is skipped without a signed-in uid or a set id", () => {
    prefetchSpeakingChallengeSet(null, 5);
    prefetchSpeakingChallengeSet({ uid: "s-1" }, 0);
    expect(callEdgeFunction).not.toHaveBeenCalled();
});

test("a failed prefetch is dropped so entering the level fetches again", async () => {
    const user = { uid: "s-2" };
    callEdgeFunction.mockRejectedValueOnce(new Error("offline")).mockResolvedValueOnce({ challenge: { id: 9 } });
    prefetchSpeakingChallengeSet(user, 9);
    await new Promise(resolve => setTimeout(resolve, 0));
    await expect(getSpeakingChallengeSet(user, 9)).resolves.toEqual({ challenge: { id: 9 } });
    expect(callEdgeFunction).toHaveBeenCalledTimes(2);
});

test("a prefetched set for one student is never handed to another student (user switch)", async () => {
    callEdgeFunction.mockResolvedValueOnce({ owner: "a" }).mockResolvedValueOnce({ owner: "b" });
    prefetchSpeakingChallengeSet({ uid: "student-a" }, 11);
    await expect(getSpeakingChallengeSet({ uid: "student-b" }, 11)).resolves.toEqual({ owner: "b" });
});

test("mode other than challenge is normalised to easy for the cache key", async () => {
    callEdgeFunction.mockResolvedValueOnce({ cached: true });
    const user = { uid: "s-3" };
    prefetchSpeakingChallengeSet(user, 12, "weird");
    await expect(getSpeakingChallengeSet(user, 12, "easy")).resolves.toEqual({ cached: true });
    expect(callEdgeFunction).toHaveBeenCalledTimes(1);
});
