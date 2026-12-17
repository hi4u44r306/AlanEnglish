import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import AdminStoreOrders from "./AdminStoreOrders";
import { loadAdminStoreOrders, updateStoreFulfillment, updateStoreShippingMethod } from "../../services/storeService";
import { toast } from "react-toastify";

const mockAuth = { firebaseUser: { uid: "admin-test" } };
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => mockAuth }));
jest.mock("../../services/storeService", () => ({
    loadAdminStoreOrders: jest.fn(),
    updateStoreFulfillment: jest.fn(),
    updateStoreShippingMethod: jest.fn()
}));
jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));

const paidOrder = { id: 11, order_number: "AE-0001", customer_email: "buyer@example.test", payment_status: "paid", fulfillment_status: "preparing", recipient_name: "測試收件人", recipient_phone: "0900000000", postal_code: "100", city: "台北市", district: "中正區", address_line1: "測試路 1 號", store_order_items: [{ id: 1, package_name: "測試包", quantity: 1 }] };
const pendingOrder = { ...paidOrder, id: 12, order_number: "AE-0002", payment_status: "pending" };
const method = { code: "home", name: "宅配", fee_twd: 80, enabled: true };

const renderPage = async () => { render(<AdminStoreOrders />); await act(async () => {}); };

describe("AdminStoreOrders round2", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        loadAdminStoreOrders.mockResolvedValue({ orders: [paidOrder, pendingOrder], shipping_methods: [method] });
    });

    test("未付款訂單的出貨欄位全部鎖定", async () => {
        await renderPage();
        const saveButtons = screen.getAllByRole("button", { name: /儲存準備中/ });
        expect(saveButtons[0]).not.toBeDisabled();
        expect(saveButtons[1]).toBeDisabled();
        expect(screen.getByText("等待付款")).toBeInTheDocument();
    });

    test("連點儲存出貨只送一次，處理中顯示儲存中，成功後重新載入並恢復", async () => {
        let resolve;
        updateStoreFulfillment.mockReturnValue(new Promise(r => { resolve = r; }));
        await renderPage();
        fireEvent.change(screen.getAllByLabelText("物流單號")[0], { target: { value: "TRACK-1" } });
        const button = screen.getAllByRole("button", { name: /儲存準備中/ })[0];
        fireEvent.click(button);
        fireEvent.click(button);
        expect(updateStoreFulfillment).toHaveBeenCalledTimes(1);
        expect(updateStoreFulfillment.mock.calls[0][1]).toEqual(expect.objectContaining({ order_id: 11, tracking_number: "TRACK-1" }));
        expect(screen.getByRole("button", { name: "儲存中…" })).toBeDisabled();
        await act(async () => resolve({}));
        expect(toast.success).toHaveBeenCalledWith("出貨進度已更新");
        expect(loadAdminStoreOrders).toHaveBeenCalledTimes(2);
        expect(screen.getAllByRole("button", { name: /儲存準備中/ })[0]).not.toBeDisabled();
    });

    test("儲存失敗顯示錯誤並恢復按鈕", async () => {
        updateStoreFulfillment.mockRejectedValue(new Error("訂單尚未付款"));
        await renderPage();
        fireEvent.click(screen.getAllByRole("button", { name: /儲存準備中/ })[0]);
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("訂單尚未付款"));
        expect(screen.getAllByRole("button", { name: /儲存準備中/ })[0]).not.toBeDisabled();
    });

    test("切換出貨狀態會更新按鈕文字", async () => {
        await renderPage();
        fireEvent.change(screen.getAllByLabelText("出貨狀態")[0], { target: { value: "shipping" } });
        expect(screen.getByRole("button", { name: /儲存運送中/ })).toBeInTheDocument();
    });

    test("配送設定連點只送一次、失敗後恢復", async () => {
        let reject;
        updateStoreShippingMethod.mockReturnValue(new Promise((_, r) => { reject = r; }));
        await renderPage();
        fireEvent.change(screen.getByLabelText("運費（TWD）"), { target: { value: "120" } });
        const button = screen.getByRole("button", { name: "儲存配送設定" });
        fireEvent.click(button);
        fireEvent.click(button);
        expect(updateStoreShippingMethod).toHaveBeenCalledTimes(1);
        expect(updateStoreShippingMethod.mock.calls[0][1]).toEqual(expect.objectContaining({ code: "home", fee_twd: 120 }));
        expect(screen.getByRole("button", { name: "儲存中…" })).toBeDisabled();
        await act(async () => reject(new Error("運費超出範圍")));
        expect(toast.error).toHaveBeenCalledWith("運費超出範圍");
        expect(screen.getByRole("button", { name: "儲存配送設定" })).not.toBeDisabled();
    });

    test("重新整理按鈕重新讀取；讀取失敗顯示錯誤", async () => {
        await renderPage();
        loadAdminStoreOrders.mockRejectedValueOnce(new Error("讀取失敗"));
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /重新整理/ })); });
        expect(toast.error).toHaveBeenCalledWith("讀取失敗");
    });

    test("儲存途中離開頁面不會崩潰", async () => {
        let resolve;
        updateStoreFulfillment.mockReturnValue(new Promise(r => { resolve = r; }));
        const view = render(<AdminStoreOrders />);
        await act(async () => {});
        fireEvent.click(screen.getAllByRole("button", { name: /儲存準備中/ })[0]);
        view.unmount();
        await act(async () => resolve({}));
        expect(toast.success).toHaveBeenCalled();
    });
});
