import React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import AdminMaterialPackages from "./AdminMaterialPackages";
import { discontinueMaterialPackage, loadCommerceAdmin, publishMaterialPackage, saveMaterialPackage } from "../../services/commerceService";
import { toast } from "react-toastify";

const mockAuth = { firebaseUser: { uid: "admin-test" } };
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => mockAuth }));
jest.mock("../../services/commerceService", () => ({
    loadCommerceAdmin: jest.fn(),
    saveMaterialPackage: jest.fn(),
    publishMaterialPackage: jest.fn(),
    discontinueMaterialPackage: jest.fn()
}));
jest.mock("react-toastify", () => ({ toast: { error: jest.fn(), success: jest.fn() } }));

const books = [
    { id: 1, name: "測試課本", code: "TB", book_categories: { code: "textbook" } },
    { id: 2, name: "測試習作", code: "WB", book_categories: { code: "workbook" } },
    { id: 3, name: "測試聽力", code: "LB", book_categories: { code: "listening" } }
];
const draft = { id: 50, name: "草稿包", status: "draft", standard_price_twd: 1380, inventory_quantity: null, material_package_books: [{ role: "textbook", book_id: 1 }], material_package_tracks: [] };
const published = { id: 51, name: "已上架包", status: "published", standard_price_twd: 1380, inventory_quantity: 3 };

const rowOf = name => screen.getAllByText(name).map(node => node.closest("tr")).find(Boolean);
const renderPage = async () => { render(<AdminMaterialPackages />); await act(async () => {}); };
const fillRequired = () => {
    fireEvent.change(screen.getByLabelText("商品包名稱"), { target: { value: "新包" } });
    fireEvent.change(screen.getByLabelText("課本"), { target: { value: "1" } });
    fireEvent.change(screen.getByLabelText("Workbook"), { target: { value: "2" } });
    fireEvent.change(screen.getByLabelText("聽力本"), { target: { value: "3" } });
};

describe("AdminMaterialPackages round2", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        window.scrollTo = jest.fn();
        loadCommerceAdmin.mockResolvedValue({ books, tracks: [], packages: [draft, published] });
    });

    test("連點儲存草稿只送一次，處理中顯示並在成功後恢復", async () => {
        let resolve;
        saveMaterialPackage.mockReturnValue(new Promise(r => { resolve = r; }));
        await renderPage();
        fillRequired();
        const button = screen.getByRole("button", { name: /儲存草稿/ });
        fireEvent.click(button);
        fireEvent.click(button);
        expect(saveMaterialPackage).toHaveBeenCalledTimes(1);
        expect(saveMaterialPackage.mock.calls[0][1].books).toEqual([
            { book_id: 1, role: "textbook" }, { book_id: 2, role: "workbook" }, { book_id: 3, role: "listening_book" }
        ]);
        expect(screen.getByRole("button", { name: /儲存中…/ })).toBeDisabled();
        await act(async () => resolve({ package: { id: 99 } }));
        expect(toast.success).toHaveBeenCalledWith("商品包草稿已儲存");
        expect(screen.getByRole("heading", { name: "編輯商品包" })).toBeInTheDocument();
        expect(screen.getByRole("button", { name: /儲存草稿/ })).not.toBeDisabled();
    });

    test("儲存失敗顯示錯誤並恢復", async () => {
        saveMaterialPackage.mockRejectedValue(new Error("名稱重複"));
        await renderPage();
        fillRequired();
        fireEvent.click(screen.getByRole("button", { name: /儲存草稿/ }));
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("名稱重複"));
        expect(screen.getByRole("button", { name: /儲存草稿/ })).not.toBeDisabled();
    });

    test("上架缺資料時顯示中文說明", async () => {
        publishMaterialPackage.mockRejectedValue(new Error("material_package_incomplete"));
        await renderPage();
        const row = rowOf("草稿包");
        fireEvent.click(within(row).getByRole("button", { name: "上架" }));
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith(expect.stringContaining("上架前必須有單一售價")));
    });

    test("已上架商品不能直接編輯，停售會呼叫停售 API", async () => {
        discontinueMaterialPackage.mockResolvedValue({});
        await renderPage();
        const row = rowOf("已上架包");
        expect(within(row).getByRole("button", { name: /先停售再編輯/ })).toBeDisabled();
        expect(within(row).queryByRole("button", { name: "上架" })).not.toBeInTheDocument();
        await act(async () => { fireEvent.click(within(row).getByRole("button", { name: "停售" })); });
        expect(discontinueMaterialPackage).toHaveBeenCalledWith({ uid: "admin-test" }, 51);
        expect(toast.success).toHaveBeenCalledWith("商品包已停售");
    });

    test("編輯草稿帶入資料，新草稿按鈕清空", async () => {
        await renderPage();
        fireEvent.click(within(rowOf("草稿包")).getByRole("button", { name: /編輯/ }));
        expect(screen.getByLabelText("商品包名稱")).toHaveValue("草稿包");
        expect(screen.getByLabelText("課本")).toHaveValue("1");
        fireEvent.click(screen.getByRole("button", { name: /新草稿/ }));
        expect(screen.getByLabelText("商品包名稱")).toHaveValue("");
    });

    test("上架與停售處理中時所有狀態按鈕停用", async () => {
        let resolve;
        publishMaterialPackage.mockReturnValue(new Promise(r => { resolve = r; }));
        await renderPage();
        const row = rowOf("草稿包");
        fireEvent.click(within(row).getByRole("button", { name: "上架" }));
        fireEvent.click(within(row).getByRole("button", { name: "上架" }));
        expect(publishMaterialPackage).toHaveBeenCalledTimes(1);
        expect(within(row).getByRole("button", { name: "停售" })).toBeDisabled();
        await act(async () => resolve({}));
        expect(within(row).getByRole("button", { name: "上架" })).not.toBeDisabled();
    });
});
