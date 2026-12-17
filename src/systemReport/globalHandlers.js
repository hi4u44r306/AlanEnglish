import { getBuildId, newReportId } from "./reportClient";
import { showSystemReport } from "./reportBus";
import { canAutoReload, markReloadPending } from "./reloadGuard";
import { saveResume } from "./resume";

const CHUNK_PATTERN = /ChunkLoadError|Loading (CSS )?chunk [\w-]+ failed|Failed to fetch dynamically imported module|Unexpected token '<'/i;
const IGNORE_PATTERN = /ResizeObserver loop|^Script error\.?$|chrome-extension:|moz-extension:/i;

export const isChunkError = error => CHUNK_PATTERN.test(`${error?.name || ""} ${error?.message || error || ""}`);

// 部署新版後，舊頁面找不到舊檔案是正常現象：確認伺服器上真的有新版，就安靜地重新整理一次，不打擾使用者也不送回報。
const hasNewerBuild = async () => {
    const current = getBuildId();
    if (current === "dev" || current === "unknown") return false;
    try {
        const response = await fetch("/asset-manifest.json", { cache: "no-store" });
        if (!response.ok) return false;
        const manifest = await response.json();
        const latest = ((manifest?.files?.["main.js"] || "").match(/main\.([\w-]+)\.js/) || [])[1];
        return Boolean(latest && latest !== current);
    } catch (error) {
        return false;
    }
};

export const handleChunkFailure = async error => {
    if (await hasNewerBuild() && canAutoReload("chunk")) {
        markReloadPending(true, "chunk");
        saveResume();
        window.location.reload();
        return;
    }
    showSystemReport({
        id: newReportId(),
        kind: "chunk_load",
        signature: "chunk_load",
        error_name: error?.name || "ChunkLoadError",
        error_message: error?.message || String(error || ""),
        stack: error?.stack || ""
    });
};

let uninstallGlobalHandlers = null;

// Installing twice (hot reload, tests) must not double every report; the returned function removes the handlers.
export const installGlobalHandlers = () => {
    if (uninstallGlobalHandlers) return uninstallGlobalHandlers;
    const handle = (error, fallbackMessage) => {
        const text = `${error?.message || error || fallbackMessage || ""}`;
        if (IGNORE_PATTERN.test(text)) return;
        // A failure inside the handler must not become a new unhandled rejection that is handled again.
        if (isChunkError(error || { message: text })) handleChunkFailure(error || { name: "ChunkLoadError", message: text }).catch(() => {});
    };
    const onError = event => handle(event.error, event.message);
    const onRejection = event => handle(event.reason);
    window.addEventListener("error", onError);
    window.addEventListener("unhandledrejection", onRejection);
    uninstallGlobalHandlers = () => {
        window.removeEventListener("error", onError);
        window.removeEventListener("unhandledrejection", onRejection);
        uninstallGlobalHandlers = null;
    };
    return uninstallGlobalHandlers;
};
