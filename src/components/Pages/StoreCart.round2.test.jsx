import React from "react";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import StoreCart from "./StoreCart";
import { StoreProvider } from "../../store/StoreContext";
import { PUBLIC_MATERIAL_SALES_ENABLED } from "../../constants/commerceAvailability";

let mockSession = null;
jest.mock("../../store/storeSupabase", () => ({
    storeSupabase: {
        auth: {
            getSession: () => Promise.resolve({ data: { session: mockSession } }),
            onAuthStateChange: () => ({ data: { subscription: { unsubscribe: jest.fn() } } }),
            signOut: jest.fn()
        }
    }
}));
jest.mock("./StoreHeader", () => () => <div>商城頁首</div>);

const CART_KEY = "ae-store-cart-v1";
const item = (overrides = {}) => ({ packageId: 1, quantity: 2, name: "測試教材包", price: 100, coverUrl: "", maximum: 5, ...overrides });

const renderCart = async cart => {
    window.localStorage.setItem(CART_KEY, JSON.stringify(cart));
    render(<MemoryRouter><StoreProvider><StoreCart /></StoreProvider></MemoryRouter>);
    await act(async () => {});
};
const storedCart = () => JSON.parse(window.localStorage.getItem(CART_KEY));

describe("StoreCart round2", () => {
    beforeEach(() => { window.localStorage.clear(); mockSession = null; });

    test("公開教材包販售維持關閉（購物車路由只在開關開啟時才顯示）", () => {
        expect(PUBLIC_MATERIAL_SALES_ENABLED).toBe(false);
    });

    test("空購物車顯示空狀態與選購連結，不顯示結帳", async () => {
        await renderCart([]);
        expect(screen.getByText("購物車是空的")).toBeInTheDocument();
        expect(screen.getByRole("link", { name: "前往選購教材" })).toHaveAttribute("href", "/shop");
        expect(screen.queryByText("填寫寄送資料")).not.toBeInTheDocument();
        expect(screen.queryByText("商品小計")).not.toBeInTheDocument();
    });

    test("移除最後一項商品後回到空狀態並清掉儲存", async () => {
        await renderCart([item()]);
        expect(screen.getAllByText("NT$200").length).toBeGreaterThan(0);
        fireEvent.click(screen.getByRole("button", { name: "移除 測試教材包" }));
        expect(screen.getByText("購物車是空的")).toBeInTheDocument();
        expect(storedCart()).toEqual([]);
    });

    test("減少到 1 以下不會變成 0 或負數", async () => {
        await renderCart([item({ quantity: 1 })]);
        fireEvent.click(screen.getByRole("button", { name: "減少數量" }));
        expect(screen.getByRole("spinbutton", { name: "數量" })).toHaveValue(1);
        expect(storedCart()[0].quantity).toBe(1);
    });

    test("增加不會超過每筆上限", async () => {
        await renderCart([item({ quantity: 5, maximum: 5 })]);
        fireEvent.click(screen.getByRole("button", { name: "增加數量" }));
        expect(screen.getByRole("spinbutton", { name: "數量" })).toHaveValue(5);
    });

    test.each([["0"], ["-3"], ["abc"], [""]])("直接輸入 %p 會被修正為 1，金額不會出現 NaN", async raw => {
        await renderCart([item({ quantity: 3 })]);
        fireEvent.change(screen.getByRole("spinbutton", { name: "數量" }), { target: { value: raw } });
        expect(storedCart()[0].quantity).toBe(1);
        expect(screen.queryByText(/NaN/)).not.toBeInTheDocument();
        expect(screen.getAllByText("NT$100").length).toBeGreaterThan(0);
    });

    test("輸入超過上限會被限制在上限", async () => {
        await renderCart([item({ quantity: 1, maximum: 5 })]);
        fireEvent.change(screen.getByRole("spinbutton", { name: "數量" }), { target: { value: "999" } });
        expect(storedCart()[0].quantity).toBe(5);
    });

    test("被竄改的儲存資料（數量 0 或負數）不會進入購物車", async () => {
        await renderCart([item({ packageId: 1, quantity: 0 }), item({ packageId: 2, quantity: -1, name: "負數包" })]);
        expect(screen.getByText("購物車是空的")).toBeInTheDocument();
    });

    test("未登入時結帳連結導向登入，登入後導向寄送資料", async () => {
        await renderCart([item()]);
        expect(screen.getByRole("link", { name: "登入商城後結帳" })).toHaveAttribute("href", "/shop/login?next=/shop/checkout");
    });

    test("已登入時顯示填寫寄送資料", async () => {
        mockSession = { user: { id: "u1" } };
        await renderCart([item()]);
        await waitFor(() => expect(screen.getByRole("link", { name: "填寫寄送資料" })).toHaveAttribute("href", "/shop/checkout"));
    });
});
