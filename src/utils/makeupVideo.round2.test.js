import { addDays, formatSeconds, formatVideoRange, mondayOf, parseTimeInput, weekdayLabel, youtubeEmbedUrl, youtubeWatchUrl } from "./makeupVideo";

test("date maths across month, year and DST-free boundaries", () => {
    expect(addDays("2026-12-31", 1)).toBe("2027-01-01");
    expect(addDays("2028-02-28", 1)).toBe("2028-02-29");
    expect(addDays("2026-03-01", -1)).toBe("2026-02-28");
    expect(mondayOf("2026-12-14")).toBe("2026-12-14");
    expect(mondayOf("2026-12-20")).toBe("2026-12-14");
    expect(mondayOf("2027-01-01")).toBe("2026-12-28");
    expect(weekdayLabel("2026-12-20")).toBe("日");
});

test("time input boundaries", () => {
    expect(parseTimeInput(" 0 ")).toBe(0);
    expect(parseTimeInput("0:59")).toBe(59);
    expect(parseTimeInput("0:60")).toBeNull();
    expect(parseTimeInput("24:00:00")).toBe(86400);
    expect(parseTimeInput("24:00:01")).toBeNull();
    expect(parseTimeInput("1:2:3:4")).toBeNull();
    expect(parseTimeInput("1:")).toBeNull();
    expect(parseTimeInput("-5")).toBeNull();
    expect(parseTimeInput("1.5")).toBeNull();
    expect(parseTimeInput(null)).toBeNull();
    expect(parseTimeInput(undefined)).toBeNull();
    expect(parseTimeInput(90)).toBe(90);
});

test("formatSeconds rejects invalid input and floors fractions", () => {
    expect(formatSeconds(-1)).toBe("");
    expect(formatSeconds("abc")).toBe("");
    expect(formatSeconds(Infinity)).toBe("");
    expect(formatSeconds(59.9)).toBe("0:59");
    expect(formatSeconds(3600)).toBe("1:00:00");
    expect(formatSeconds(0)).toBe("0:00");
});

test("ranges with missing start", () => {
    expect(formatVideoRange(undefined, 65)).toBe("0:00–1:05");
    expect(formatVideoRange(30, 0)).toBe("從 0:30 開始");
});

test("YouTube links only accept a canonical 11-character id in embeds", () => {
    expect(youtubeEmbedUrl("not a url", 0)).toBe("");
    expect(youtubeEmbedUrl("https://www.youtube.com/watch?v=abc", 0)).toBe("");
    expect(youtubeEmbedUrl("https://www.youtube.com/watch?v=abcdefghij_", undefined)).toBe("https://www.youtube-nocookie.com/embed/abcdefghij_?start=0&rel=0&playsinline=1");
    expect(youtubeWatchUrl("https://www.youtube.com/watch?v=abcdefghijk")).toBe("https://www.youtube.com/watch?v=abcdefghijk&t=0s");
    expect(youtubeWatchUrl("garbage", 5)).toBe("");
});
