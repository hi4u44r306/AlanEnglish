import { resetAdventureAssetWarmupForTests, warmAdventureAssets } from "./adventureAssetWarmup";

jest.mock("../components/Pages/speakingBookThumbs", () => ({ SPEAKING_BOOK_THUMBS: { a: "/thumb-a.webp", b: "data:image/png;base64,AAA" } }));
jest.mock("../components/Pages/speakingCartoonAssets", () => ({
    CARTOON_ASSETS: { map: "/map.webp", other: 5 },
    CARTOON_SIDE_ASSETS: { side: "/side.webp" }
}));

const setConnection = value => Object.defineProperty(navigator, "connection", { value, configurable: true });
const setHidden = value => Object.defineProperty(document, "hidden", { value, configurable: true });
const flush = () => new Promise(resolve => setTimeout(resolve, 0));
let idleCallback;

beforeEach(() => {
    resetAdventureAssetWarmupForTests();
    setConnection(undefined);
    setHidden(false);
    window.requestIdleCallback = jest.fn(callback => { idleCallback = callback; });
    global.fetch = jest.fn().mockResolvedValue({ arrayBuffer: () => Promise.resolve(new ArrayBuffer(1)) });
});
afterEach(() => { delete window.requestIdleCallback; setHidden(false); });

test("fetches thumbnails first, skips data: URLs and non-strings, low priority", async () => {
    warmAdventureAssets();
    await idleCallback();
    expect(fetch.mock.calls.map(call => call[0])).toEqual(["/thumb-a.webp", "/map.webp", "/side.webp"]);
    expect(fetch.mock.calls[0][1]).toEqual({ priority: "low" });
});

test("a failed image does not stop the rest", async () => {
    fetch.mockRejectedValueOnce(new TypeError("offline"));
    warmAdventureAssets();
    await expect(idleCallback()).resolves.toBeUndefined();
    expect(fetch).toHaveBeenCalledTimes(3);
});

test("stops when the tab is hidden or the connection becomes slow", async () => {
    warmAdventureAssets();
    fetch.mockImplementationOnce(async () => { setHidden(true); return { arrayBuffer: async () => null }; });
    await idleCallback();
    expect(fetch).toHaveBeenCalledTimes(1);

    resetAdventureAssetWarmupForTests(); setHidden(false); fetch.mockClear();
    warmAdventureAssets();
    fetch.mockImplementationOnce(async () => { setConnection({ effectiveType: "3g" }); return { arrayBuffer: async () => null }; });
    await idleCallback();
    expect(fetch).toHaveBeenCalledTimes(1);
});

test("falls back to a timer when requestIdleCallback is missing", async () => {
    delete window.requestIdleCallback;
    jest.useFakeTimers();
    warmAdventureAssets();
    expect(fetch).not.toHaveBeenCalled();
    jest.advanceTimersByTime(4000);
    jest.useRealTimers();
    await flush(); await flush();
    expect(fetch).toHaveBeenCalled();
});
