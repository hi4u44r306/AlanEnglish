import { sortLinkItemsAscending } from "./linkSort";

const ids = list => list.map(item => item.id);

describe("sortLinkItemsAscending", () => {
    test("empty / nullish input", () => {
        expect(sortLinkItemsAscending(null)).toEqual([]);
        expect(sortLinkItemsAscending(undefined)).toEqual([]);
        expect(sortLinkItemsAscending([])).toEqual([]);
    });

    test("category order, unknown/missing categories last; input untouched", () => {
        const items = [
            { id: 1, category: "speedphonics" },
            { id: 2, category: "unknown" },
            { id: 3, category: "special" },
            { id: 4 },
            { id: 5, category: "listening" },
            { id: 6, category: "exercise" },
            { id: 7, category: "discovery" }
        ];
        expect(ids(sortLinkItemsAscending(items))).toEqual([3, 6, 5, 7, 1, 2, 4]);
        expect(ids(items)).toEqual([1, 2, 3, 4, 5, 6, 7]);
    });

    test("titles within a category use natural Chinese/number order", () => {
        const items = [
            { id: 1, category: "exercise", title: "練習 10" },
            { id: 2, category: "exercise", title: "練習 2" },
            { id: 3, category: "exercise", title: "練習 1" },
            { id: 4, category: "exercise", title: null }
        ];
        expect(ids(sortLinkItemsAscending(items))).toEqual([4, 3, 2, 1]);
    });

    test("equal title → sort_order (incl. 0/negative/missing) → id", () => {
        const items = [
            { id: 5, title: "A", sort_order: 2 },
            { id: 4, title: "A", sort_order: -1 },
            { id: 3, title: "A" },
            { id: 2, title: "A", sort_order: 0 },
            { id: 1, title: "a", sort_order: 2 }
        ];
        expect(ids(sortLinkItemsAscending(items))).toEqual([4, 2, 3, 1, 5]);
    });
});
