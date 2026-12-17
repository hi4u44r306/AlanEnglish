const UA = {
    iphoneSafari: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1",
    iphoneChrome: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) CriOS/120.0 Mobile/15E148 Safari/604.1",
    iphoneFirefox: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) FxiOS/120.0 Mobile/15E148 Safari/605.1.15",
    iphoneLine: "Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148 Safari Line/13.20.0",
    ipadDesktop: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
    androidChrome: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36",
    androidSamsung: "Mozilla/5.0 (Linux; Android 14; SM-S918B) AppleWebKit/537.36 (KHTML, like Gecko) SamsungBrowser/23.0 Chrome/115.0 Mobile Safari/537.36",
    androidFacebook: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 [FB_IAB/FB4A;FBAV/440.0]",
    androidInstagram: "Mozilla/5.0 (Linux; Android 14; Pixel 8) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Mobile Safari/537.36 Instagram 300.0",
    androidFirefox: "Mozilla/5.0 (Android 14; Mobile; rv:120.0) Gecko/120.0 Firefox/120.0",
    windowsChrome: "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0 Safari/537.36",
    macSafari: "Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Safari/605.1.15",
    pipeline: "Mozilla/5.0 (X11; Linux x86_64) Pipeline/1.0"
};

let guide;
beforeEach(() => { jest.resetModules(); guide = require("./installGuide"); });

describe("detectInstallEnvironment", () => {
    const detect = (ua, extra = {}) => guide.detectInstallEnvironment({ userAgent: ua, ...extra });

    test.each([
        ["iphoneSafari", {}, { platform: "ios", browser: "safari", inAppName: "" }],
        ["iphoneChrome", {}, { platform: "ios", browser: "ios-chrome", inAppName: "" }],
        ["iphoneFirefox", {}, { platform: "ios", browser: "ios-other", inAppName: "" }],
        ["iphoneLine", {}, { platform: "ios", browser: "line", inAppName: "LINE" }],
        ["ipadDesktop", { maxTouchPoints: 5 }, { platform: "ios", browser: "safari", inAppName: "" }],
        ["macSafari", { maxTouchPoints: 0 }, { platform: "desktop", browser: "other", inAppName: "" }],
        ["macSafari", { maxTouchPoints: 1 }, { platform: "desktop", browser: "other", inAppName: "" }],
        ["androidChrome", {}, { platform: "android", browser: "chrome", inAppName: "" }],
        ["androidSamsung", {}, { platform: "android", browser: "samsung", inAppName: "" }],
        ["androidFacebook", {}, { platform: "android", browser: "facebook", inAppName: "Facebook" }],
        ["androidInstagram", {}, { platform: "android", browser: "instagram", inAppName: "Instagram" }],
        ["androidFirefox", {}, { platform: "android", browser: "other", inAppName: "" }],
        ["windowsChrome", {}, { platform: "desktop", browser: "chrome", inAppName: "" }],
        ["pipeline", {}, { platform: "desktop", browser: "other", inAppName: "" }]
    ])("%s %j", (name, extra, expected) => {
        expect(detect(UA[name], extra)).toEqual(expected);
    });

    test("missing navigator fields fall back to desktop/other", () => {
        expect(guide.detectInstallEnvironment({})).toEqual({ platform: "desktop", browser: "other", inAppName: "" });
    });
});

describe("screen / standalone helpers", () => {
    afterEach(() => { delete window.matchMedia; delete window.navigator.standalone; });

    test("handheld by coarse pointer or narrow width", () => {
        window.matchMedia = jest.fn(query => ({ matches: query === "(pointer: coarse)" }));
        expect(guide.isHandheldScreen()).toBe(true);
        window.matchMedia = jest.fn(() => ({ matches: false }));
        window.innerWidth = 759;
        expect(guide.isHandheldScreen()).toBe(true);
        window.innerWidth = 760;
        expect(guide.isHandheldScreen()).toBe(false);
        delete window.matchMedia;
        window.innerWidth = 1024;
        expect(guide.isHandheldScreen()).toBe(false);
    });

    test("installed app by display-mode or iOS navigator.standalone", () => {
        window.matchMedia = jest.fn(query => ({ matches: query === "(display-mode: standalone)" }));
        expect(guide.isRunningAsInstalledApp()).toBe(true);
        window.matchMedia = jest.fn(() => ({ matches: false }));
        expect(guide.isRunningAsInstalledApp()).toBe(false);
        Object.defineProperty(window.navigator, "standalone", { value: true, configurable: true });
        expect(guide.isRunningAsInstalledApp()).toBe(true);
    });

    test("externalBrowserUrl keeps existing params and adds the LINE flag once", () => {
        expect(guide.externalBrowserUrl("https://alanenglish.example/install?x=1&openExternalBrowser=0"))
            .toBe("https://alanenglish.example/install?x=1&openExternalBrowser=1");
        expect(() => guide.externalBrowserUrl("not a url")).toThrow();
    });
});

describe("install prompt", () => {
    const fireBeforeInstall = outcome => {
        const event = new Event("beforeinstallprompt", { cancelable: true });
        event.prompt = jest.fn().mockResolvedValue(undefined);
        event.userChoice = Promise.resolve(outcome === undefined ? undefined : { outcome });
        window.dispatchEvent(event);
        return event;
    };

    test("unavailable before the browser offers it", async () => {
        expect(guide.getInstallPrompt()).toBeNull();
        await expect(guide.runInstallPrompt()).resolves.toBe("unavailable");
    });

    test("captures the event, notifies subscribers, prompts once", async () => {
        const listener = jest.fn();
        const unsubscribe = guide.subscribeInstallPrompt(listener);
        const event = fireBeforeInstall("accepted");
        expect(event.defaultPrevented).toBe(true);
        expect(guide.getInstallPrompt()).toBe(event);
        expect(listener).toHaveBeenLastCalledWith(event);
        await expect(guide.runInstallPrompt()).resolves.toBe("accepted");
        expect(event.prompt).toHaveBeenCalledTimes(1);
        expect(listener).toHaveBeenLastCalledWith(null);
        await expect(guide.runInstallPrompt()).resolves.toBe("unavailable");
        unsubscribe();
        fireBeforeInstall("accepted");
        expect(listener).toHaveBeenCalledTimes(2);
    });

    test("missing choice counts as dismissed; appinstalled clears the prompt", async () => {
        fireBeforeInstall(undefined);
        await expect(guide.runInstallPrompt()).resolves.toBe("dismissed");
        fireBeforeInstall("accepted");
        window.dispatchEvent(new Event("appinstalled"));
        expect(guide.getInstallPrompt()).toBeNull();
    });
});
