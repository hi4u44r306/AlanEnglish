import {
    disableWebPush, disconnectWebPushOnLogout, enableWebPush, getCurrentWebPushStatus, getWebPushAvailability,
    getWebPushConfig, sendWebPushTest, unsubscribeBrowserPush
} from "./webPushService";
import { callEdgeFunction } from "./edgeFunctionClient";

jest.mock("./edgeFunctionClient", () => ({ callEdgeFunction: jest.fn() }));

const DESKTOP_UA = "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36";
const IPHONE_UA = "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1";
const define = (target, key, value) => Object.defineProperty(target, key, { value, configurable: true, writable: true });
const user = { uid: "fixture-student" };

let subscription, pushManager, registration, serviceWorker, Notification;
const setup = ({ ua = DESKTOP_UA, permission = "granted", standalone = false, existing = null, platform = "Win32", touch = 0 } = {}) => {
    define(window, "isSecureContext", true);
    define(window, "PushManager", function PushManager() {});
    Notification = { permission, requestPermission: jest.fn(async () => { Notification.permission = "granted"; return "granted"; }) };
    define(window, "Notification", Notification);
    define(global, "Notification", Notification);
    define(navigator, "userAgent", ua);
    define(navigator, "platform", platform);
    define(navigator, "maxTouchPoints", touch);
    define(navigator, "standalone", undefined);
    define(window, "matchMedia", jest.fn(() => ({ matches: standalone })));
    subscription = {
        endpoint: "https://push.example.test/endpoint-1",
        toJSON: () => ({ keys: { p256dh: "pub", auth: "auth" } }),
        unsubscribe: jest.fn().mockResolvedValue(true)
    };
    pushManager = { getSubscription: jest.fn().mockResolvedValue(existing), subscribe: jest.fn().mockResolvedValue(subscription) };
    registration = { pushManager };
    serviceWorker = { register: jest.fn().mockResolvedValue(registration), getRegistration: jest.fn().mockResolvedValue(registration) };
    define(navigator, "serviceWorker", serviceWorker);
};

beforeEach(() => {
    jest.clearAllMocks();
    callEdgeFunction.mockResolvedValue({ active: true });
    setup();
});
afterEach(() => { delete navigator.serviceWorker; delete window.PushManager; });

describe("availability", () => {
    test("supported desktop browser", () => {
        expect(getWebPushAvailability()).toEqual({ supported: true, reason: "" });
    });

    test("insecure context or missing APIs are unsupported", () => {
        define(window, "isSecureContext", false);
        expect(getWebPushAvailability().supported).toBe(false);
        setup();
        delete navigator.serviceWorker;
        expect(getWebPushAvailability().supported).toBe(false);
        setup();
        delete window.PushManager;
        expect(getWebPushAvailability().supported).toBe(false);
    });

    test("iPhone Safari tab must be added to the home screen first; standalone is fine", () => {
        setup({ ua: IPHONE_UA });
        expect(getWebPushAvailability()).toMatchObject({ supported: false, reason: expect.stringContaining("主畫面") });
        setup({ ua: IPHONE_UA, standalone: true });
        expect(getWebPushAvailability().supported).toBe(true);
    });

    test("iPad in desktop mode (MacIntel + touch) is treated as Apple mobile", () => {
        setup({ ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", platform: "MacIntel", touch: 5 });
        expect(getWebPushAvailability().supported).toBe(false);
        setup({ ua: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7)", platform: "MacIntel", touch: 0 });
        expect(getWebPushAvailability().supported).toBe(true);
    });

    test("permission denied", () => {
        setup({ permission: "denied" });
        expect(getWebPushAvailability()).toMatchObject({ supported: false, reason: expect.stringContaining("封鎖") });
    });
});

describe("status", () => {
    test("unsupported browser never touches the service worker", async () => {
        setup({ permission: "denied" });
        await expect(getCurrentWebPushStatus(user)).resolves.toMatchObject({ supported: false, active: false });
        expect(serviceWorker.register).not.toHaveBeenCalled();
        expect(callEdgeFunction).not.toHaveBeenCalled();
    });

    test("no browser subscription → inactive without a server call", async () => {
        await expect(getCurrentWebPushStatus(user)).resolves.toMatchObject({ supported: true, active: false });
        expect(callEdgeFunction).not.toHaveBeenCalled();
    });

    test("subscription is checked with the server; only a literal true counts", async () => {
        setup({ existing: { endpoint: "https://push.example.test/e" } });
        callEdgeFunction.mockResolvedValueOnce({ active: "yes" });
        await expect(getCurrentWebPushStatus(user)).resolves.toMatchObject({ active: false });
        expect(callEdgeFunction).toHaveBeenCalledWith("web-push-manager", user, { action: "status", endpoint: "https://push.example.test/e" });
        callEdgeFunction.mockResolvedValueOnce({ active: true });
        await expect(getCurrentWebPushStatus(user)).resolves.toMatchObject({ active: true });
    });

    test("config call", async () => {
        await getWebPushConfig(user);
        expect(callEdgeFunction).toHaveBeenCalledWith("web-push-manager", user, { action: "config" });
    });
});

describe("enable", () => {
    test("unsupported browser throws the readable reason", async () => {
        setup({ permission: "denied" });
        await expect(enableWebPush(user, "AQAB")).rejects.toThrow("封鎖");
    });

    test("asks permission when default, subscribes and registers with the server", async () => {
        setup({ permission: "default" });
        await enableWebPush(user, "AQAB-_");
        expect(Notification.requestPermission).toHaveBeenCalledTimes(1);
        expect(serviceWorker.register).toHaveBeenCalledWith("/web-push-sw.js", { scope: "/" });
        const options = pushManager.subscribe.mock.calls[0][0];
        expect(options.userVisibleOnly).toBe(true);
        expect(options.applicationServerKey).toBeInstanceOf(Uint8Array);
        expect(callEdgeFunction).toHaveBeenCalledWith("web-push-manager", user, {
            action: "subscribe", endpoint: subscription.endpoint, keys: { p256dh: "pub", auth: "auth" }, device_label: "Android／瀏覽器"
        });
    });

    test("permission refused", async () => {
        setup({ permission: "default" });
        Notification.requestPermission.mockResolvedValueOnce("denied");
        await expect(enableWebPush(user, "AQAB")).rejects.toThrow("未取得通知權限");
        expect(serviceWorker.register).not.toHaveBeenCalled();
    });

    test("already subscribed reuses the existing subscription", async () => {
        setup({ existing: null });
        pushManager.getSubscription.mockResolvedValue(subscription);
        await enableWebPush(user, "AQAB");
        expect(pushManager.subscribe).not.toHaveBeenCalled();
        expect(callEdgeFunction).toHaveBeenCalledWith("web-push-manager", user, expect.objectContaining({ action: "subscribe", endpoint: subscription.endpoint }));
    });

    test("server failure removes the browser subscription and rethrows", async () => {
        callEdgeFunction.mockRejectedValueOnce(new Error("伺服器忙碌"));
        await expect(enableWebPush(user, "AQAB")).rejects.toThrow("伺服器忙碌");
        expect(subscription.unsubscribe).toHaveBeenCalled();
    });

    test("regression: a missing server public key gives a readable error before asking permission", async () => {
        // Before the fix this reached keyBytes(undefined) and showed "Cannot read properties of undefined".
        setup({ permission: "default" });
        await expect(enableWebPush(user, undefined)).rejects.toThrow("推播設定尚未完成");
        expect(Notification.requestPermission).not.toHaveBeenCalled();
        expect(pushManager.subscribe).not.toHaveBeenCalled();
    });

    test("iPhone home-screen app is labelled as such", async () => {
        setup({ ua: IPHONE_UA, standalone: true });
        await enableWebPush(user, "AQAB");
        expect(callEdgeFunction.mock.calls[0][2].device_label).toBe("iPhone／iPad 主畫面");
    });
});

describe("disable / logout", () => {
    test("nothing to do without service worker support or subscription", async () => {
        await disableWebPush(user);
        expect(callEdgeFunction).not.toHaveBeenCalled();
        delete navigator.serviceWorker;
        await expect(disableWebPush(user)).resolves.toBeUndefined();
        await expect(unsubscribeBrowserPush()).resolves.toBeUndefined();
    });

    test("tells the server then removes the browser subscription, even if the server fails", async () => {
        pushManager.getSubscription.mockResolvedValue(subscription);
        await disableWebPush(user);
        expect(callEdgeFunction).toHaveBeenCalledWith("web-push-manager", user, { action: "unsubscribe", endpoint: subscription.endpoint });
        expect(subscription.unsubscribe).toHaveBeenCalledTimes(1);
        callEdgeFunction.mockRejectedValueOnce(new Error("offline"));
        await expect(disableWebPush(user)).rejects.toThrow("offline");
        expect(subscription.unsubscribe).toHaveBeenCalledTimes(2);
    });

    test("logout never throws even when the server call fails", async () => {
        pushManager.getSubscription.mockResolvedValue(subscription);
        callEdgeFunction.mockRejectedValueOnce(new Error("offline"));
        await expect(disconnectWebPushOnLogout(user)).resolves.toBeUndefined();
        expect(subscription.unsubscribe).toHaveBeenCalled();
    });

    test("unsubscribeBrowserPush only touches the browser", async () => {
        pushManager.getSubscription.mockResolvedValue(subscription);
        await unsubscribeBrowserPush();
        expect(subscription.unsubscribe).toHaveBeenCalled();
        expect(callEdgeFunction).not.toHaveBeenCalled();
    });

    test("test push needs an existing subscription", async () => {
        await expect(sendWebPushTest(user)).rejects.toThrow("尚未訂閱");
        pushManager.getSubscription.mockResolvedValue(subscription);
        await sendWebPushTest(user);
        expect(callEdgeFunction).toHaveBeenCalledWith("web-push-manager", user, { action: "send_test", endpoint: subscription.endpoint });
    });
});
