import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import SpeakingPdfImageCropper, { cropPdfCanvasToJpeg } from "./SpeakingPdfImageCropper";
import { loadPdfJsLib } from "../../utils/pdfjsLoader";

jest.mock("../../utils/pdfjsLoader", () => ({ loadPdfJsLib: jest.fn() }));

const makePdfFile = (name = "workbook.pdf", type = "application/pdf") => {
    const file = new File(["%PDF-test"], name, { type });
    file.arrayBuffer = () => Promise.resolve(new ArrayBuffer(8));
    return file;
};
const makeDoc = (numPages = 3) => ({
    numPages,
    destroy: jest.fn(),
    getPage: jest.fn(() => Promise.resolve({
        getViewport: () => ({ width: 100, height: 140 }),
        render: () => ({ promise: Promise.resolve() })
    }))
});
// Mirrors the browser: picking the same file again only fires change when the input value was cleared.
const trackedInputs = new WeakSet();
const browserLikeFileInput = input => {
    let current = "";
    trackedInputs.add(input);
    Object.defineProperty(input, "value", { configurable: true, get: () => current, set: next => { current = next; } });
    return input;
};
const chooseFile = async (input, file) => {
    const nextValue = file ? `C:\\fakepath\\${file.name}` : "";
    const tracked = trackedInputs.has(input);
    if (tracked && file && input.value === nextValue) return;
    if (tracked && file) input.value = nextValue;
    await act(async () => { fireEvent.change(input, { target: { files: file ? [file] : [] } }); });
};

describe("SpeakingPdfImageCropper round2", () => {
    let doc;
    beforeEach(() => {
        jest.clearAllMocks();
        doc = makeDoc();
        loadPdfJsLib.mockResolvedValue({ getDocument: jest.fn(() => ({ promise: Promise.resolve(doc) })) });
        jest.spyOn(HTMLCanvasElement.prototype, "getContext").mockImplementation(() => ({ fillRect: jest.fn(), drawImage: jest.fn(), fillStyle: "" }));
        jest.spyOn(HTMLCanvasElement.prototype, "toDataURL").mockImplementation(() => "data:image/jpeg;base64,AAAA");
        jest.spyOn(HTMLCanvasElement.prototype, "toBlob").mockImplementation(callback => callback(new Blob(["jpg"], { type: "image/jpeg" })));
    });
    afterEach(() => jest.restoreAllMocks());

    test("沒有選檔時不做任何事", async () => {
        render(<SpeakingPdfImageCropper onUseCrop={jest.fn()} onClose={jest.fn()} />);
        await chooseFile(screen.getByLabelText("教材 PDF"), undefined);
        expect(loadPdfJsLib).not.toHaveBeenCalled();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    test("選到非 PDF 顯示錯誤", async () => {
        render(<SpeakingPdfImageCropper onUseCrop={jest.fn()} onClose={jest.fn()} />);
        await chooseFile(screen.getByLabelText("教材 PDF"), makePdfFile("photo.png", "image/png"));
        expect(screen.getByRole("alert")).toHaveTextContent("請選擇 PDF 檔案");
        expect(loadPdfJsLib).not.toHaveBeenCalled();
    });

    test("regression: 開啟失敗後再選同一個 PDF 仍會重新嘗試（檔案欄位會清空）", async () => {
        loadPdfJsLib.mockRejectedValueOnce(new Error("PDF 元件載入失敗"));
        render(<SpeakingPdfImageCropper onUseCrop={jest.fn()} onClose={jest.fn()} />);
        const input = browserLikeFileInput(screen.getByLabelText("教材 PDF"));
        const file = makePdfFile();
        await chooseFile(input, file);
        expect(screen.getByRole("alert")).toHaveTextContent("PDF 元件載入失敗");
        expect(input.value).toBe("");
        await chooseFile(input, file);
        expect(loadPdfJsLib).toHaveBeenCalledTimes(2);
        expect(screen.getByAltText("PDF 第 1 頁預覽")).toBeInTheDocument();
        expect(screen.queryByRole("alert")).not.toBeInTheDocument();
    });

    test("載入 PDF 後可換頁；頁碼超出範圍會被限制", async () => {
        render(<SpeakingPdfImageCropper onUseCrop={jest.fn()} onClose={jest.fn()} />);
        await chooseFile(screen.getByLabelText("教材 PDF"), makePdfFile());
        expect(screen.getByText("workbook.pdf")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("PDF 實際頁次"), { target: { value: "99" } });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /載入第 99 頁／共 3 頁/ })); });
        expect(doc.getPage).toHaveBeenLastCalledWith(3);
        expect(screen.getByAltText("PDF 第 3 頁預覽")).toBeInTheDocument();
        fireEvent.change(screen.getByLabelText("PDF 實際頁次"), { target: { value: "" } });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /載入第/ })); });
        expect(doc.getPage).toHaveBeenLastCalledWith(1);
    });

    test("頁面繪製失敗顯示錯誤並結束讀取狀態", async () => {
        doc.getPage.mockRejectedValueOnce(new Error("頁面損壞"));
        render(<SpeakingPdfImageCropper onUseCrop={jest.fn()} onClose={jest.fn()} />);
        await chooseFile(screen.getByLabelText("教材 PDF"), makePdfFile());
        expect(screen.getByRole("alert")).toHaveTextContent("頁面損壞");
        expect(screen.queryByText(/正在以高解析度處理/)).not.toBeInTheDocument();
        expect(screen.getByLabelText("教材 PDF")).not.toBeDisabled();
    });

    test("使用裁切圖片：處理中停用、成功後關閉，只送一次", async () => {
        let resolve;
        const onUseCrop = jest.fn(() => new Promise(r => { resolve = r; }));
        const onClose = jest.fn();
        render(<SpeakingPdfImageCropper onUseCrop={onUseCrop} onClose={onClose} />);
        await chooseFile(screen.getByLabelText("教材 PDF"), makePdfFile());
        const button = screen.getByRole("button", { name: /使用這張裁切圖片/ });
        await act(async () => { fireEvent.click(button); });
        fireEvent.click(button);
        expect(onUseCrop).toHaveBeenCalledTimes(1);
        expect(onUseCrop.mock.calls[0][0].name).toBe("workbook-p1-crop.jpg");
        expect(button).toBeDisabled();
        await act(async () => resolve());
        expect(onClose).toHaveBeenCalledTimes(1);
    });

    test("上傳裁切圖失敗顯示錯誤、不關閉並恢復按鈕", async () => {
        const onClose = jest.fn();
        render(<SpeakingPdfImageCropper onUseCrop={jest.fn().mockRejectedValue(new Error("圖片上傳失敗"))} onClose={onClose} />);
        await chooseFile(screen.getByLabelText("教材 PDF"), makePdfFile());
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /使用這張裁切圖片/ })); });
        expect(screen.getByRole("alert")).toHaveTextContent("圖片上傳失敗");
        expect(onClose).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: /使用這張裁切圖片/ })).not.toBeDisabled();
    });

    test("cropPdfCanvasToJpeg 在無法輸出時丟出中文錯誤", async () => {
        HTMLCanvasElement.prototype.toBlob.mockImplementation(callback => callback(null));
        const source = document.createElement("canvas");
        source.width = 100; source.height = 100;
        await expect(cropPdfCanvasToJpeg(source, { x: 0.9, y: 0.9, width: 0.5, height: 0.5 }, 2)).rejects.toThrow("無法輸出 PDF 圖片");
    });

    test("關閉按鈕呼叫 onClose", () => {
        const onClose = jest.fn();
        render(<SpeakingPdfImageCropper onUseCrop={jest.fn()} onClose={onClose} />);
        fireEvent.click(screen.getByRole("button", { name: "關閉 PDF 圖片擷取" }));
        expect(onClose).toHaveBeenCalled();
    });
});
