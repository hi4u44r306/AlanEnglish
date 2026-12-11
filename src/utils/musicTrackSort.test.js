import { sortMusicTracksAscending } from "./musicTrackSort";

const ids = list => list.map(track => track.id);

describe("sortMusicTracksAscending", () => {
    test("null/undefined/empty input returns a new empty array", () => {
        expect(sortMusicTracksAscending(null)).toEqual([]);
        expect(sortMusicTracksAscending(undefined)).toEqual([]);
        expect(sortMusicTracksAscending([])).toEqual([]);
    });

    test("does not mutate input", () => {
        const input = [{ id: 2, sort_order: 2 }, { id: 1, sort_order: 1 }];
        const output = sortMusicTracksAscending(input);
        expect(ids(input)).toEqual([2, 1]);
        expect(ids(output)).toEqual([1, 2]);
    });

    test("sort_order first, including 0, negative and numeric strings; missing/invalid go last", () => {
        const tracks = [
            { id: 1, sort_order: null, music_name: "a" },
            { id: 2, sort_order: "10" },
            { id: 3, sort_order: 0 },
            { id: 4, sort_order: -1 },
            { id: 5, sort_order: "abc", music_name: "b" },
            { id: 6, sort_order: "" , music_name: "c"},
            { id: 7, sort_order: 2 }
        ];
        expect(ids(sortMusicTracksAscending(tracks))).toEqual([4, 3, 7, 2, 1, 5, 6]);
    });

    test("equal sort_order falls back to natural label order (display_page > page > music_name)", () => {
        const tracks = [
            { id: 1, sort_order: 1, display_page: "P10" },
            { id: 2, sort_order: 1, display_page: "P2" },
            { id: 3, sort_order: 1, page: "P1" },
            { id: 4, sort_order: 1, music_name: "P3.mp3" }
        ];
        expect(ids(sortMusicTracksAscending(tracks))).toEqual([3, 2, 4, 1]);
    });

    test("Chinese and number mixed titles sort numerically", () => {
        const tracks = [
            { id: 1, music_name: "第10課" },
            { id: 2, music_name: "第2課" },
            { id: 3, music_name: "第1課" }
        ];
        expect(ids(sortMusicTracksAscending(tracks))).toEqual([3, 2, 1]);
    });

    test("equal label then music_name then id", () => {
        const tracks = [
            { id: 9, display_page: "P1", music_name: "b" },
            { id: 8, display_page: "P1", music_name: "a" },
            { id: 3, display_page: "P1", music_name: "a" },
            { id: null, display_page: "P1", music_name: "a" }
        ];
        expect(ids(sortMusicTracksAscending(tracks))).toEqual([null, 3, 8, 9]);
    });

    test("case-insensitive (sensitivity base)", () => {
        const tracks = [{ id: 2, music_name: "b" }, { id: 1, music_name: "A" }, { id: 3, music_name: "a" }];
        expect(ids(sortMusicTracksAscending(tracks))).toEqual([1, 3, 2]);
    });
});
