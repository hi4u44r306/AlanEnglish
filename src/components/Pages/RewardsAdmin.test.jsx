import React from "react";
import { act, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import "@testing-library/jest-dom";
import { toast } from "react-toastify";
import RewardsAdmin from "./RewardsAdmin";
import { useAuth } from "../../auth/AuthContext";
import {
    deleteReward,
    getRewardAdminCatalog,
    saveReward,
    updateRewardRedemption,
    uploadGamificationImage
} from "../../services/gamificationService";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/gamificationService", () => ({
    deleteReward: jest.fn(),
    getRewardAdminCatalog: jest.fn(),
    saveReward: jest.fn(),
    updateRewardRedemption: jest.fn(),
    uploadGamificationImage: jest.fn()
}));
jest.mock("../fragment/BirthdayRewardSettings", () => () => <div>生日獎勵設定</div>);
jest.mock("react-toastify", () => ({ toast: { success: jest.fn(), error: jest.fn() } }));

const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};

const fakeUser = { uid: "fake-admin" };
const reward = { id: 1, name: "測試鉛筆", points_cost: 30, stock_quantity: 5, enabled: true, fulfillment_type: "physical", applicable_classes: ["E1"] };
const redemption = { id: 9, status: "pending", reward_name: "測試鉛筆", points_cost: 30, student: { english_name: "FakeKid", class: "E1" } };
const catalog = { rewards: [reward], redemptions: [redemption] };

const saveButton = () => screen.getByRole("button", { name: /新增獎品|儲存修改|儲存中/ });

describe("RewardsAdmin", () => {
    let confirmSpy;
    beforeEach(() => {
        jest.clearAllMocks();
        useAuth.mockReturnValue({ firebaseUser: fakeUser });
        getRewardAdminCatalog.mockResolvedValue(catalog);
        confirmSpy = jest.spyOn(window, "confirm").mockReturnValue(true);
        window.scrollTo = jest.fn();
    });
    afterEach(() => confirmSpy.mockRestore());

    it("shows loading then the reward list; refresh button reloads", async () => {
        const pending = deferred();
        getRewardAdminCatalog.mockReturnValueOnce(pending.promise);
        render(<RewardsAdmin />);
        expect(screen.getByText("資料載入中…")).toBeInTheDocument();
        expect(screen.getByRole("button", { name: "更新" })).toBeDisabled();
        await act(async () => pending.resolve(catalog));
        expect(screen.getByText("測試鉛筆")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "更新" }));
        await waitFor(() => expect(getRewardAdminCatalog).toHaveBeenCalledTimes(2));
    });

    it("empty catalog shows empty states on both tabs", async () => {
        getRewardAdminCatalog.mockResolvedValue({});
        render(<RewardsAdmin />);
        expect(await screen.findByText("目前還沒有獎品。")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: /兌換代訂/ }));
        expect(screen.getByText("目前沒有兌換申請。")).toBeInTheDocument();
    });

    it("load failure shows an error toast, leaves loading state, and refresh retries", async () => {
        getRewardAdminCatalog.mockRejectedValueOnce(new Error("讀取失敗（測試）"));
        render(<RewardsAdmin />);
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("讀取失敗（測試）"));
        expect(screen.getByText("目前還沒有獎品。")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "更新" }));
        expect(await screen.findByText("測試鉛筆")).toBeInTheDocument();
    });

    it("save: double click saves ONCE, shows saving, then resets form and reloads", async () => {
        const pending = deferred();
        saveReward.mockReturnValue(pending.promise);
        render(<RewardsAdmin />);
        await screen.findByText("測試鉛筆");
        fireEvent.change(screen.getByLabelText("獎品名稱"), { target: { value: "測試橡皮擦" } });
        fireEvent.click(screen.getByRole("checkbox", { name: "E3" }));
        fireEvent.click(saveButton());
        fireEvent.click(saveButton());
        expect(saveButton()).toBeDisabled();
        expect(saveButton()).toHaveTextContent("儲存中…");
        expect(saveReward).toHaveBeenCalledTimes(1);
        expect(saveReward.mock.calls[0][1]).toMatchObject({ name: "測試橡皮擦", points_cost: 50, applicable_classes: ["E3"], per_student_limit: 1 });
        await act(async () => pending.resolve({}));
        expect(toast.success).toHaveBeenCalledWith("獎品已新增");
        expect(screen.getByLabelText("獎品名稱")).toHaveValue("");
        expect(getRewardAdminCatalog).toHaveBeenCalledTimes(2);
        expect(saveButton()).toBeEnabled();
    });

    it("save rejection shows error toast and re-enables", async () => {
        saveReward.mockRejectedValue(new Error("network (fake)"));
        render(<RewardsAdmin />);
        await screen.findByText("測試鉛筆");
        fireEvent.change(screen.getByLabelText("獎品名稱"), { target: { value: "測試橡皮擦" } });
        fireEvent.click(saveButton());
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("network (fake)"));
        expect(saveButton()).toBeEnabled();
        expect(screen.getByLabelText("獎品名稱")).toHaveValue("測試橡皮擦");
    });

    it("edit button fills the form; '新增另一個' resets; blank per-student limit is sent as null", async () => {
        saveReward.mockResolvedValue({});
        render(<RewardsAdmin />);
        await screen.findByText("測試鉛筆");
        fireEvent.click(screen.getByRole("button", { name: "編輯" }));
        expect(screen.getByRole("heading", { name: "編輯獎品" })).toBeInTheDocument();
        expect(screen.getByLabelText("獎品名稱")).toHaveValue("測試鉛筆");
        fireEvent.change(screen.getByLabelText("每位學生上限"), { target: { value: "" } });
        fireEvent.click(saveButton());
        await waitFor(() => expect(saveReward).toHaveBeenCalledWith(fakeUser, expect.objectContaining({ id: 1, per_student_limit: null })));
        expect(toast.success).toHaveBeenCalledWith("獎品已更新");
        fireEvent.click(screen.getByRole("button", { name: "編輯" }));
        fireEvent.click(screen.getByRole("button", { name: "新增另一個" }));
        expect(screen.getByRole("heading", { name: "新增獎品" })).toBeInTheDocument();
    });

    it("delete asks for confirmation; cancel does nothing; confirm deletes and reloads; failure toasts", async () => {
        render(<RewardsAdmin />);
        await screen.findByText("測試鉛筆");
        confirmSpy.mockReturnValueOnce(false);
        fireEvent.click(screen.getByRole("button", { name: "刪除" }));
        expect(deleteReward).not.toHaveBeenCalled();
        deleteReward.mockResolvedValueOnce({ archived: true });
        fireEvent.click(screen.getByRole("button", { name: "刪除" }));
        await waitFor(() => expect(toast.success).toHaveBeenCalledWith("已有兌換紀錄，已改為下架"));
        deleteReward.mockRejectedValueOnce(new Error("刪除失敗（測試）"));
        fireEvent.click(screen.getByRole("button", { name: "刪除" }));
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("刪除失敗（測試）"));
    });

    it("image picker opens the hidden file input; upload success sets preview, failure toasts", async () => {
        uploadGamificationImage.mockResolvedValueOnce({ path: "fake/path.png", image_url: "https://fake.invalid/a.png" });
        const { container } = render(<RewardsAdmin />);
        await screen.findByText("測試鉛筆");
        const input = container.querySelector("input[type=file]");
        const clickSpy = jest.spyOn(input, "click");
        fireEvent.click(screen.getByRole("button", { name: "上傳獎品照片" }));
        expect(clickSpy).toHaveBeenCalled();
        const file = new File(["x"], "fake.png", { type: "image/png" });
        await act(async () => fireEvent.change(input, { target: { files: [file] } }));
        expect(screen.getByAltText("獎品預覽")).toHaveAttribute("src", "https://fake.invalid/a.png");
        uploadGamificationImage.mockRejectedValueOnce(new Error("too big (fake)"));
        await act(async () => fireEvent.change(input, { target: { files: [file] } }));
        expect(toast.error).toHaveBeenCalledWith("too big (fake)");
    });

    it("orders tab: pending badge, status buttons confirm, update, and disable while busy", async () => {
        const pending = deferred();
        updateRewardRedemption.mockReturnValue(pending.promise);
        render(<RewardsAdmin />);
        await screen.findByText("測試鉛筆");
        const ordersTab = screen.getByRole("button", { name: /兌換代訂/ });
        expect(within(ordersTab).getByText("1")).toBeInTheDocument();
        fireEvent.click(ordersTab);
        expect(screen.getByText("FakeKid")).toBeInTheDocument();
        const approve = screen.getByRole("button", { name: "確認兌換" });
        fireEvent.click(approve);
        fireEvent.click(approve);
        expect(updateRewardRedemption).toHaveBeenCalledTimes(1);
        expect(updateRewardRedemption).toHaveBeenCalledWith(fakeUser, 9, "approved");
        expect(approve).toBeDisabled();
        await act(async () => pending.resolve({}));
        expect(toast.success).toHaveBeenCalledWith("兌換狀態已更新");
    });

    it("cancel redemption confirm mentions refund; rejection toasts and re-enables", async () => {
        updateRewardRedemption.mockRejectedValue(new Error("network (fake)"));
        render(<RewardsAdmin />);
        await screen.findByText("測試鉛筆");
        fireEvent.click(screen.getByRole("button", { name: /兌換代訂/ }));
        fireEvent.click(screen.getByRole("button", { name: "拒絕 / 取消" }));
        expect(confirmSpy).toHaveBeenLastCalledWith(expect.stringContaining("自動退回 30 P"));
        await waitFor(() => expect(toast.error).toHaveBeenCalledWith("network (fake)"));
        expect(screen.getByRole("button", { name: "拒絕 / 取消" })).toBeEnabled();
    });

    it("unmount while loading does not crash", async () => {
        const pending = deferred();
        getRewardAdminCatalog.mockReturnValue(pending.promise);
        const errorSpy = jest.spyOn(console, "error").mockImplementation(() => {});
        const { unmount } = render(<RewardsAdmin />);
        unmount();
        await act(async () => pending.resolve(catalog));
        expect(errorSpy).not.toHaveBeenCalled();
        errorSpy.mockRestore();
    });
});
