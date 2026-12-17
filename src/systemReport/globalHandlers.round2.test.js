import { handleChunkFailure, installGlobalHandlers, isChunkError } from "./globalHandlers";
import { getBuildId } from "./reportClient";
import { showSystemReport } from "./reportBus";
import { canAutoReload, markReloadPending } from "./reloadGuard";
import { saveResume } from "./resume";

jest.mock("./reportClient", () => ({ getBuildId: jest.fn(), newReportId: jest.fn() }));
jest.mock("./reportBus", () => ({ showSystemReport: jest.fn() }));
jest.mock("./reloadGuard", () => ({ canAutoReload: jest.fn(), markReloadPending: jest.fn() }));
jest.mock("./resume", () => ({ saveResume: jest.fn() }));

const flush = () => new Promise(resolve => setTimeout(resolve, 0));
const chunkError = () => Object.assign(new Error("Loading chunk 42 failed."), { name: "ChunkLoadError" });
const fireError = (error, message) => {
    const event = new Event("error");
    event.error = error; event.message = message;
    window.dispatchEvent(event);
};
const fireRejection = reason => {
    const event = new Event("unhandledrejection");
    event.reason = reason;
    window.dispatchEvent(event);
};

let uninstall, reload;
beforeEach(() => {
    getBuildId.mockReturnValue("dev");
    canAutoReload.mockReturnValue(true);
    showSystemReport.mockReturnValue(true);
    reload = jest.fn();
    Object.defineProperty(window, "location", { configurable: true, value: { ...window.location, reload } });
    global.fetch = jest.fn();
    uninstall = installGlobalHandlers();
});
afterEach(() => { uninstall?.(); });

test("ordinary errors, ResizeObserver noise and cross-origin 'Script error.' are ignored", async () => {
    fireError(new TypeError("x is undefined"));
    fireError(null, "ResizeObserver loop limit exceeded");
    fireError(null, "Script error.");
    fireRejection(new Error("network down"));
    await flush();
    expect(showSystemReport).not.toHaveBeenCalled();
});

test("a chunk failure from an error event or a rejection shows one chunk_load report", async () => {
    fireError(chunkError());
    await flush();
    expect(showSystemReport).toHaveBeenCalledWith(expect.objectContaining({ kind: "chunk_load", signature: "chunk_load", error_name: "ChunkLoadError" }));
    fireRejection("Failed to fetch dynamically imported module: /static/js/x.js");
    await flush();
    expect(showSystemReport).toHaveBeenCalledTimes(2);
    expect(showSystemReport.mock.calls[1][0]).toMatchObject({ error_message: expect.stringContaining("dynamically imported") });
});

test("regression: installing twice does not double the handlers, and uninstall removes them", async () => {
    // Before the fix there was no guard and no way to remove the listeners.
    const again = installGlobalHandlers();
    expect(again).toBe(uninstall);
    fireError(chunkError());
    await flush();
    expect(showSystemReport).toHaveBeenCalledTimes(1);
    uninstall();
    uninstall = null;
    // (An error event with no listener would be rethrown by the jsdom test environment, so use a rejection.)
    fireRejection(chunkError());
    await flush();
    expect(showSystemReport).toHaveBeenCalledTimes(1);
});

test("regression: a failure while reporting does not escape as a new unhandled rejection", async () => {
    showSystemReport.mockImplementation(() => { throw new Error("Loading chunk 99 failed"); });
    const unhandled = jest.fn();
    process.on("unhandledRejection", unhandled);
    try {
        fireError(chunkError());
        await flush(); await flush();
        expect(showSystemReport).toHaveBeenCalledTimes(1);
        expect(unhandled).not.toHaveBeenCalled();
    } finally {
        process.removeListener("unhandledRejection", unhandled);
    }
});

describe("handleChunkFailure", () => {
    test("reloads quietly when the server has a newer build and auto reload is allowed", async () => {
        getBuildId.mockReturnValue("aaa111");
        fetch.mockResolvedValue({ ok: true, json: async () => ({ files: { "main.js": "/static/js/main.bbb222.js" } }) });
        await handleChunkFailure(chunkError());
        expect(fetch).toHaveBeenCalledWith("/asset-manifest.json", { cache: "no-store" });
        expect(markReloadPending).toHaveBeenCalledWith(true, "chunk");
        expect(saveResume).toHaveBeenCalled();
        expect(reload).toHaveBeenCalled();
        expect(showSystemReport).not.toHaveBeenCalled();
    });

    test("same build, manifest error, bad JSON or reload limit → report instead of reload", async () => {
        getBuildId.mockReturnValue("aaa111");
        fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ files: { "main.js": "/static/js/main.aaa111.js" } }) });
        await handleChunkFailure(chunkError());
        fetch.mockResolvedValueOnce({ ok: false });
        await handleChunkFailure(chunkError());
        fetch.mockResolvedValueOnce({ ok: true, json: async () => { throw new SyntaxError("x"); } });
        await handleChunkFailure(chunkError());
        fetch.mockRejectedValueOnce(new TypeError("offline"));
        await handleChunkFailure(chunkError());
        canAutoReload.mockReturnValue(false);
        fetch.mockResolvedValueOnce({ ok: true, json: async () => ({ files: { "main.js": "/static/js/main.ccc.js" } }) });
        await handleChunkFailure(chunkError());
        expect(reload).not.toHaveBeenCalled();
        expect(showSystemReport).toHaveBeenCalledTimes(5);
    });

    test("development build never fetches the manifest; non-Error values are stringified", async () => {
        await handleChunkFailure("Loading CSS chunk 7 failed");
        expect(fetch).not.toHaveBeenCalled();
        expect(showSystemReport).toHaveBeenCalledWith(expect.objectContaining({ error_name: "ChunkLoadError", error_message: "Loading CSS chunk 7 failed", stack: "" }));
    });
});

test("isChunkError boundaries", () => {
    expect(isChunkError({ name: "ChunkLoadError" })).toBe(true);
    expect(isChunkError("Unexpected token '<'")).toBe(true);
    expect(isChunkError(new Error("Loading chunk abc-def failed."))).toBe(true);
    expect(isChunkError(null)).toBe(false);
    expect(isChunkError(new Error("chunk"))).toBe(false);
});
