import React from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import UnitProfitCalculator from "./UnitProfitCalculator";

const KEY = "ae-unit-profit-v1:admin-test";

describe("UnitProfitCalculator round2", () => {
    beforeEach(() => window.localStorage.clear());

    test("半年／一年方案按鈕會改變售價與月數並保存", () => {
        render(<UnitProfitCalculator userId="admin-test" fixedTwd={0} />);
        fireEvent.click(screen.getByRole("button", { name: "套用半年方案 1,980" }));
        expect(screen.getByLabelText("售價")).toHaveValue(1980);
        expect(screen.getByLabelText("附幾個月平台")).toHaveValue(6);
        expect(JSON.parse(window.localStorage.getItem(KEY))).toEqual(expect.objectContaining({ price: "1980", months: "6" }));
        fireEvent.click(screen.getByRole("button", { name: "套用一年方案 3,280" }));
        expect(screen.getByLabelText("售價")).toHaveValue(3280);
        expect(screen.getByLabelText("附幾個月平台")).toHaveValue(12);
    });

    test.each([[""], ["-5"]])("欄位為 %p 時不試算也不出現 NaN", value => {
        render(<UnitProfitCalculator userId="admin-test" fixedTwd={1000} />);
        fireEvent.change(screen.getByLabelText("運費"), { target: { value } });
        expect(screen.getByRole("alert")).toHaveTextContent("每一格都要填數字");
        expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
    });

    test("售價 0 時顯示虧損且不顯示百分比 NaN", () => {
        render(<UnitProfitCalculator userId="admin-test" fixedTwd={1000} />);
        fireEvent.change(screen.getByLabelText("售價"), { target: { value: "0" } });
        expect(screen.getByText("每套虧損")).toBeInTheDocument();
        expect(screen.getByText("—")).toBeInTheDocument();
        expect(document.body.textContent).not.toMatch(/NaN|Infinity/);
    });

    test("損平套數以固定月費除以每套利潤並無條件進位", () => {
        render(<UnitProfitCalculator userId="admin-test" fixedTwd={1000} />);
        fireEvent.change(screen.getByLabelText("售價"), { target: { value: "1000" } });
        fireEvent.change(screen.getByLabelText("附幾個月平台"), { target: { value: "0" } });
        fireEvent.change(screen.getByLabelText("習作本印刷"), { target: { value: "300" } });
        fireEvent.change(screen.getByLabelText("運費"), { target: { value: "0" } });
        fireEvent.change(screen.getByLabelText("包材"), { target: { value: "0" } });
        fireEvent.change(screen.getByLabelText("金流手續費"), { target: { value: "0" } });
        expect(screen.getByText("2 套")).toBeInTheDocument();
    });

    test("損壞的保存資料回到預設值", () => {
        window.localStorage.setItem(KEY, "{broken");
        render(<UnitProfitCalculator userId="admin-test" fixedTwd={0} />);
        expect(screen.getByLabelText("售價")).toHaveValue(3280);
    });

    test("瀏覽器無法保存時顯示提示但仍可試算", () => {
        const spy = jest.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("quota"); });
        render(<UnitProfitCalculator userId="admin-test" fixedTwd={0} />);
        fireEvent.click(screen.getByRole("button", { name: "套用半年方案 1,980" }));
        expect(screen.getByText("瀏覽器無法保存，數字只在這次開啟有效。")).toBeInTheDocument();
        expect(screen.getByRole("status")).toBeInTheDocument();
        spy.mockRestore();
    });
});
