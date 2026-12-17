import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import StoreCheckout from "./StoreCheckout";
import { cancelStoreCheckout, createStoreCheckout, loadStoreConfig } from "../../services/storeService";
import { toast } from "react-toastify";

let mockStore;
jest.mock("../../store/StoreContext", () => ({ useStore: () => mockStore }));
jest.mock("../../services/storeService", () => ({
    loadStoreConfig: jest.fn(),
    createStoreCheckout: jest.fn(),
    cancelStoreCheckout: jest.fn()
}));
jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));
jest.mock("./StoreHeader", () => () => <div>商城頁首</div>);

const session = { access_token: "test-token", user: { id: "u1", user_metadata: { display_name: "測試家長" } } };
const cart = [{ packageId: 7, quantity: 2, name: "測試教材包", price: 100, maximum: 5 }];

const renderCheckout = async (path = "/shop/checkout") => {
    const view = render(<MemoryRouter initialEntries={[path]}><Routes>
        <Route path="/shop/checkout" element={<StoreCheckout />} />
        <Route path="/shop/cart" element={<div>購物車頁</div>} />
        <Route path="/shop/login" element={<div>登入頁</div>} />
    </Routes></MemoryRouter>);
    await act(async () => {});
    return view;
};
const fillForm = () => {
    const set = (label, value) => fireEvent.change(screen.getByLabelText(label), { target: { value } });
    set("手機或聯絡電話", "0912345678"); set("郵遞區號", "100"); set("縣市", "台北市"); set("鄉鎮市區", "中正區"); set("路名、巷弄、門牌", "測試路 1 號");
};
const payButton = () => screen.getByRole("button", { name: /前往 Stripe 付款|正在建立安全結帳/ });

describe("StoreCheckout round2", () => {
    let uuid = 0;
    const originalAssign = window.location;
    beforeEach(() => {
        jest.clearAllMocks();
        uuid = 0;
        Object.defineProperty(window, "crypto", { configurable: true, value: { randomUUID: jest.fn(() => `req-${++uuid}`) } });
        delete window.location;
        window.location = { assign: jest.fn(), search: "" };
        mockStore = { session, user: session.user, authLoading: false, cart };
        loadStoreConfig.mockResolvedValue({ shipping_methods: [{ code: "home", name: "宅配", fee_twd: 80 }] });
        cancelStoreCheckout.mockResolvedValue({});
    });
    afterAll(() => { window.location = originalAssign; });

    test("空購物車直接導回購物車", async () => {
        mockStore = { ...mockStore, cart: [] };
        await renderCheckout();
        expect(screen.getByText("購物車頁")).toBeInTheDocument();
    });

    test("未登入導向登入頁", async () => {
        mockStore = { ...mockStore, session: null, user: null };
        await renderCheckout();
        expect(screen.getByText("登入頁")).toBeInTheDocument();
    });

    test("帶入收件人姓名並顯示含運費合計", async () => {
        await renderCheckout();
        expect(screen.getByLabelText("收件人姓名")).toHaveValue("測試家長");
        expect(screen.getByText("NT$280")).toBeInTheDocument();
    });

    test("讀不到配送方式時不能付款並顯示錯誤", async () => {
        loadStoreConfig.mockRejectedValue(new Error("商城設定讀取失敗"));
        await renderCheckout();
        expect(toast.error).toHaveBeenCalledWith("商城設定讀取失敗");
        expect(payButton()).toBeDisabled();
    });

    test("連點付款只送出一次結帳請求，處理中顯示文字並停用", async () => {
        let resolve;
        createStoreCheckout.mockReturnValue(new Promise(r => { resolve = r; }));
        await renderCheckout();
        fillForm();
        fireEvent.click(payButton());
        fireEvent.click(payButton());
        expect(createStoreCheckout).toHaveBeenCalledTimes(1);
        expect(payButton()).toBeDisabled();
        expect(payButton()).toHaveTextContent("正在建立安全結帳…");
        expect(createStoreCheckout.mock.calls[0][1]).toEqual(expect.objectContaining({
            checkout_request_id: "req-1",
            items: [{ package_id: 7, quantity: 2 }]
        }));
        await act(async () => resolve({ url: "https://checkout.stripe.test/session" }));
        expect(window.location.assign).toHaveBeenCalledWith("https://checkout.stripe.test/session");
    });

    test("後端失敗時顯示錯誤、按鈕恢復，重試會使用新的請求編號", async () => {
        createStoreCheckout.mockRejectedValueOnce(new Error("庫存不足"));
        await renderCheckout();
        fillForm();
        fireEvent.click(payButton());
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("庫存不足"));
        expect(payButton()).not.toBeDisabled();
        expect(payButton()).toHaveTextContent("前往 Stripe 付款");
        createStoreCheckout.mockResolvedValueOnce({ url: "" });
        fireEvent.click(payButton());
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("Stripe 結帳網址建立失敗"));
        expect(createStoreCheckout.mock.calls[1][1].checkout_request_id).not.toBe(createStoreCheckout.mock.calls[0][1].checkout_request_id);
        expect(window.location.assign).not.toHaveBeenCalled();
    });

    test("付款中途離開頁面不會崩潰", async () => {
        let reject;
        createStoreCheckout.mockReturnValue(new Promise((_, r) => { reject = r; }));
        const view = await renderCheckout();
        fillForm();
        fireEvent.click(payButton());
        view.unmount();
        await act(async () => reject(new Error("離線")));
        expect(toast.error).toHaveBeenCalledWith("離線");
    });

    test("從 Stripe 取消返回時只送出一次取消請求", async () => {
        mockStore = { ...mockStore, cart: [] };
        await renderCheckout("/shop/checkout?cancelled=1&order=AE-TEST-1");
        expect(cancelStoreCheckout).toHaveBeenCalledTimes(1);
        expect(cancelStoreCheckout).toHaveBeenCalledWith(session, "AE-TEST-1");
        expect(await screen.findByText("你已取消付款，這筆訂單不會出貨。")).toBeInTheDocument();
    });

    test("取消狀態更新失敗時提示到我的訂單再取消", async () => {
        mockStore = { ...mockStore, cart: [] };
        cancelStoreCheckout.mockRejectedValue(new Error("網路錯誤"));
        await renderCheckout("/shop/checkout?cancelled=1&order=AE-TEST-2");
        expect(await screen.findByText(/訂單狀態更新失敗/)).toBeInTheDocument();
        expect(cancelStoreCheckout).toHaveBeenCalledTimes(1);
    });
});
