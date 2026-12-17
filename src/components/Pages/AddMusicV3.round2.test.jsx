import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import AddMusicV3 from "./AddMusicV3";
import {
    checkMusicTrack, createMusicBook, createMusicUpload, deleteMusicTrack, finalizeMusicUpload, getMusicAdminBootstrap,
    listMusicTracks, updateMusicTrackDisplayName
} from "../../services/musicAdminService";

let mockAuth;
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => mockAuth }));
jest.mock("../../services/musicAdminService", () => ({
    checkMusicTrack: jest.fn(), createMusicBook: jest.fn(), createMusicUpload: jest.fn(), confirmR2AudioTest: jest.fn(),
    deleteMusicTrack: jest.fn(), finalizeMusicUpload: jest.fn(), getMusicAdminBootstrap: jest.fn(), getR2AudioStatus: jest.fn(),
    listMusicTracks: jest.fn(), migrateR2AudioBatch: jest.fn(), prepareR2AudioTest: jest.fn(), updateMusicTrackDisplayName: jest.fn()
}));
const mockUploadToSignedUrl = jest.fn();
jest.mock("./supabase-config", () => ({ supabase: { storage: { from: () => ({ uploadToSignedUrl: (...args) => mockUploadToSignedUrl(...args) }) } } }));

const book = { id: 5, name: "測試讀本", code: "TEST_1" };
const track = { id: 31, display_page: "P1", page: "P1", music_name: "TEST_1_P1.mp3", track_type: "main", enabled: true, storage_provider: "r2" };
const mp3 = (name = "P21-1.mp3", size = 1024) => new File([new Uint8Array(size)], name, { type: "audio/mpeg", lastModified: 1 });
const deferred = () => { let resolve, reject; const promise = new Promise((a, b) => { resolve = a; reject = b; }); return { promise, resolve, reject }; };

const renderPage = async () => {
    const view = render(<AddMusicV3 />);
    await act(async () => {});
    return view;
};
const selectBook = async () => {
    await act(async () => { fireEvent.change(screen.getByRole("combobox"), { target: { value: "5" } }); });
};
const fileInput = container => container.querySelector('input[type="file"]');
const addFiles = (container, files) => fireEvent.change(fileInput(container), { target: { files } });
const uploadButton = () => screen.getByRole("button", { name: /上傳 \d+ 個音檔|處理中/ });

describe("AddMusicV3 round2", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        mockAuth = { firebaseUser: { uid: "teacher-test" }, role: "teacher" };
        window.alert = jest.fn();
        window.confirm = jest.fn(() => true);
        jest.spyOn(console, "error").mockImplementation(() => {});
        jest.spyOn(console, "warn").mockImplementation(() => {});
        getMusicAdminBootstrap.mockResolvedValue({ books: [book], categories: [{ id: 1, name: "讀本" }] });
        listMusicTracks.mockResolvedValue({ tracks: [] });
        checkMusicTrack.mockResolvedValue({ exists: false });
        createMusicUpload.mockResolvedValue({ provider: "supabase", upload: { token: "signed-test", path: "TEST_1/TEST_1_P21-1.mp3" } });
        mockUploadToSignedUrl.mockResolvedValue({ error: null });
        finalizeMusicUpload.mockResolvedValue({});
        global.fetch = jest.fn();
    });
    afterEach(() => { console.error.mockRestore(); console.warn.mockRestore(); });

    test("沒選教材時不能加入檔案", async () => {
        const { container } = await renderPage();
        addFiles(container, [mp3()]);
        expect(window.alert).toHaveBeenCalledWith("請先選擇教材");
    });

    test("非 MP3 與無法辨識檔名標記為無效，不能上傳；系統隱藏檔被忽略", async () => {
        const { container } = await renderPage();
        await selectBook();
        addFiles(container, [new File(["x"], "P1.wav", { type: "audio/wav" }), mp3("random.mp3"), mp3("._P2.mp3")]);
        expect(screen.getByText("只接受 MP3")).toBeInTheDocument();
        expect(screen.getByText(/無法辨識。支援/)).toBeInTheDocument();
        expect(screen.queryByText("._P2.mp3")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "上傳 0 個音檔" })).toBeDisabled();
    });

    test("同一個檔案選兩次：欄位會清空讓 onChange 再觸發，但不會重複加入", async () => {
        const { container } = await renderPage();
        await selectBook();
        const file = mp3();
        addFiles(container, [file]);
        expect(fileInput(container).value).toBe("");
        addFiles(container, [file]);
        expect(screen.getAllByText("P21-1.mp3")).toHaveLength(1);
        expect(screen.getByText(/辨識為 P21-1/)).toBeInTheDocument();
    });

    test("同一批有相同識別的音檔會被擋下", async () => {
        const { container } = await renderPage();
        await selectBook();
        addFiles(container, [mp3("P21-1.mp3"), mp3("P21_1.mp3", 2048)]);
        fireEvent.click(uploadButton());
        expect(window.alert).toHaveBeenCalledWith(expect.stringContaining("這批檔案有重複音檔"));
        expect(createMusicUpload).not.toHaveBeenCalled();
    });

    test("連點上傳只處理一次；處理中停用並顯示文字；完成後恢復", async () => {
        const d = deferred();
        createMusicUpload.mockReturnValue(d.promise);
        const { container } = await renderPage();
        await selectBook();
        addFiles(container, [mp3()]);
        const button = uploadButton();
        fireEvent.click(button);
        fireEvent.click(button);
        await act(async () => {});
        expect(createMusicUpload).toHaveBeenCalledTimes(1);
        expect(button).toBeDisabled();
        expect(button).toHaveTextContent("處理中...");
        jest.useFakeTimers();
        await act(async () => d.resolve({ provider: "supabase", upload: { token: "signed-test" } }));
        await act(async () => { jest.advanceTimersByTime(300); });
        jest.useRealTimers();
        await act(async () => {});
        expect(finalizeMusicUpload).toHaveBeenCalledTimes(1);
        expect(screen.getByText("P21-1 上傳完成")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /處理中/ })).not.toBeInTheDocument();
    });

    test("R2 上傳中途失敗顯示失敗並可只重試失敗檔", async () => {
        createMusicUpload.mockResolvedValue({ provider: "r2", upload: { signed_url: "https://r2.test/put", method: "PUT" } });
        global.fetch.mockResolvedValueOnce({ ok: false, status: 500 });
        const { container } = await renderPage();
        await selectBook();
        addFiles(container, [mp3()]);
        await act(async () => { fireEvent.click(uploadButton()); });
        expect(screen.getByText("Storage：R2 上傳失敗（HTTP 500）")).toBeInTheDocument();
        expect(finalizeMusicUpload).not.toHaveBeenCalled();
        expect(uploadButton()).not.toBeDisabled();
        global.fetch.mockResolvedValueOnce({ ok: true, status: 200 });
        jest.useFakeTimers();
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: /只重試 1 個失敗音檔/ })); });
        await act(async () => { jest.advanceTimersByTime(300); });
        jest.useRealTimers();
        await act(async () => {});
        expect(finalizeMusicUpload).toHaveBeenCalledWith(mockAuth.firebaseUser, expect.objectContaining({ storage_provider: "r2", track_key: "p21:main:1" }));
        expect(screen.getByText("P21-1 上傳完成")).toBeInTheDocument();
    });

    test("網路中斷（fetch 被拒）也會標記失敗並結束處理中狀態", async () => {
        createMusicUpload.mockResolvedValue({ provider: "r2", upload: { signed_url: "https://r2.test/put" } });
        global.fetch.mockRejectedValueOnce(new Error("The user aborted a request."));
        const { container } = await renderPage();
        await selectBook();
        addFiles(container, [mp3()]);
        await act(async () => { fireEvent.click(uploadButton()); });
        expect(screen.getByText("Storage：The user aborted a request.")).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /處理中/ })).not.toBeInTheDocument();
    });

    test("已存在的音檔會略過不重複上傳", async () => {
        checkMusicTrack.mockResolvedValue({ exists: true });
        const { container } = await renderPage();
        await selectBook();
        addFiles(container, [mp3()]);
        await act(async () => { fireEvent.click(uploadButton()); });
        expect(screen.getByText("P21-1 已存在")).toBeInTheDocument();
        expect(createMusicUpload).not.toHaveBeenCalled();
    });

    test("新增教材：缺欄位提示；Code 重複提示；成功後自動選取", async () => {
        createMusicBook.mockResolvedValue({ book: { id: 6, name: "新讀本", code: "NEW_1" } });
        await renderPage();
        fireEvent.click(screen.getByRole("button", { name: /找不到教材/ }));
        fireEvent.click(screen.getByRole("button", { name: "建立並選擇這本教材" }));
        expect(window.alert).toHaveBeenCalledWith("請完整填寫教材分類、教材名稱與 Code");
        const [, categorySelect] = screen.getAllByRole("combobox");
        fireEvent.change(categorySelect, { target: { value: "1" } });
        fireEvent.change(screen.getByPlaceholderText("例如 Super Easy Reading 1"), { target: { value: "新讀本" } });
        fireEvent.change(screen.getByPlaceholderText("例如 SER_1"), { target: { value: "test 1" } });
        expect(screen.getByPlaceholderText("例如 SER_1")).toHaveValue("test_1");
        fireEvent.click(screen.getByRole("button", { name: "建立並選擇這本教材" }));
        expect(window.alert).toHaveBeenLastCalledWith("Code「test_1」已經存在");
        fireEvent.change(screen.getByPlaceholderText("例如 SER_1"), { target: { value: "NEW_1" } });
        getMusicAdminBootstrap.mockResolvedValue({ books: [book, { id: 6, name: "新讀本", code: "NEW_1" }], categories: [] });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "建立並選擇這本教材" })); });
        expect(createMusicBook).toHaveBeenCalledTimes(1);
        expect(screen.getByRole("combobox")).toHaveValue("6");
    });

    test("新增教材失敗顯示錯誤並恢復按鈕", async () => {
        createMusicBook.mockRejectedValue(new Error("Code 格式錯誤"));
        await renderPage();
        fireEvent.click(screen.getByRole("button", { name: /找不到教材/ }));
        const [, categorySelect] = screen.getAllByRole("combobox");
        fireEvent.change(categorySelect, { target: { value: "1" } });
        fireEvent.change(screen.getByPlaceholderText("例如 Super Easy Reading 1"), { target: { value: "新讀本" } });
        fireEvent.change(screen.getByPlaceholderText("例如 SER_1"), { target: { value: "NEW_2" } });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "建立並選擇這本教材" })); });
        expect(window.alert).toHaveBeenCalledWith("新增教材失敗：Code 格式錯誤");
        expect(screen.getByRole("button", { name: "建立並選擇這本教材" })).not.toBeDisabled();
    });

    test("刪除音檔：取消確認不送出；失敗顯示錯誤並恢復按鈕", async () => {
        listMusicTracks.mockResolvedValue({ tracks: [track] });
        await renderPage();
        await selectBook();
        window.confirm = jest.fn(() => false);
        fireEvent.click(screen.getByRole("button", { name: "刪除音檔" }));
        expect(deleteMusicTrack).not.toHaveBeenCalled();
        window.confirm = jest.fn(() => true);
        deleteMusicTrack.mockRejectedValue(new Error("已有學生紀錄，不能刪除"));
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "刪除音檔" })); });
        expect(window.alert).toHaveBeenCalledWith("已有學生紀錄，不能刪除");
        expect(screen.getByRole("button", { name: "刪除音檔" })).not.toBeDisabled();
    });

    test("修改名稱：空白不能存；成功後關閉視窗並更新", async () => {
        listMusicTracks.mockResolvedValue({ tracks: [track] });
        updateMusicTrackDisplayName.mockResolvedValue({ track: { display_page: "P1 Question" } });
        await renderPage();
        await selectBook();
        fireEvent.click(screen.getByRole("button", { name: "修改名稱" }));
        const input = screen.getByPlaceholderText("例如 Track 24 或 P24 Question");
        fireEvent.change(input, { target: { value: "  " } });
        expect(screen.getByRole("button", { name: "儲存名稱" })).toBeDisabled();
        fireEvent.change(input, { target: { value: "P1 Question" } });
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "儲存名稱" })); });
        expect(screen.queryByText("修改顯示名稱")).not.toBeInTheDocument();
        expect(screen.getByText("P1 Question")).toBeInTheDocument();
    });

    test("搜尋音檔沒有結果時顯示空狀態", async () => {
        listMusicTracks.mockResolvedValue({ tracks: [track] });
        await renderPage();
        await selectBook();
        fireEvent.change(screen.getByPlaceholderText(/搜尋 P21-1/), { target: { value: "zzz" } });
        expect(screen.getByText("這本教材目前還沒有音檔。")).toBeInTheDocument();
    });

    test("非管理員看不到 R2 搬移工具", async () => {
        await renderPage();
        expect(screen.queryByText("進階：R2 搬移工具（一次性）")).not.toBeInTheDocument();
    });

    test("上傳途中離開頁面不會崩潰", async () => {
        const d = deferred();
        createMusicUpload.mockReturnValue(d.promise);
        const view = await renderPage();
        await selectBook();
        addFiles(view.container, [mp3()]);
        fireEvent.click(uploadButton());
        await act(async () => {});
        view.unmount();
        await act(async () => d.reject(new Error("中斷")));
    });
});
