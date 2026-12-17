import React from "react";
import { act, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import TeacherClassPermissions from "./TeacherClassPermissions";
import { getTeacherClassCodes, setTeacherClassCodes } from "../../services/academyStudentService";

const mockAuth = { firebaseUser: { uid: "admin-test" } };
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => mockAuth }));
jest.mock("../../services/academyStudentService", () => ({ getTeacherClassCodes: jest.fn(), setTeacherClassCodes: jest.fn() }));

const renderIt = async (props = {}) => {
    const view = render(<TeacherClassPermissions teacherId="t1" {...props} />);
    await act(async () => {});
    return view;
};
const saveButton = () => screen.getByRole("button", { name: /儲存班級|儲存中…/ });

describe("TeacherClassPermissions round2", () => {
    beforeEach(() => {
        jest.clearAllMocks();
        getTeacherClassCodes.mockResolvedValue({ class_codes: ["E3"] });
        window.confirm = jest.fn(() => true);
    });

    test("只提供 E1、E3、E5、E7 四個班級", async () => {
        await renderIt();
        const classButtons = screen.getAllByRole("button").filter(button => button.hasAttribute("aria-pressed"));
        expect(classButtons.map(button => button.textContent)).toEqual(["E1", "E3", "E5", "E7"]);
        ["E2", "E4", "E6", "E8"].forEach(code => expect(screen.queryByRole("button", { name: code })).not.toBeInTheDocument());
        expect(screen.getByRole("button", { name: "E3" })).toHaveAttribute("aria-pressed", "true");
    });

    test("未變更時不能儲存；變更後可儲存，改回原樣又停用", async () => {
        await renderIt();
        expect(saveButton()).toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "E7" }));
        expect(saveButton()).not.toBeDisabled();
        fireEvent.click(screen.getByRole("button", { name: "E7" }));
        expect(saveButton()).toBeDisabled();
    });

    test("連點儲存只送一次，處理中停用，成功後顯示訊息並恢復", async () => {
        let resolve;
        setTeacherClassCodes.mockReturnValue(new Promise(r => { resolve = r; }));
        await renderIt();
        fireEvent.click(screen.getByRole("button", { name: "E1" }));
        fireEvent.click(saveButton());
        fireEvent.click(saveButton());
        expect(setTeacherClassCodes).toHaveBeenCalledTimes(1);
        expect(setTeacherClassCodes).toHaveBeenCalledWith(mockAuth.firebaseUser, "t1", ["E1", "E3"]);
        expect(saveButton()).toHaveTextContent("儲存中…");
        expect(screen.getByRole("button", { name: "E1" })).toBeDisabled();
        await act(async () => resolve({ class_codes: ["E1", "E3"] }));
        expect(screen.getByRole("status")).toHaveTextContent("班級授權已更新。");
        expect(screen.getByRole("button", { name: "E1" })).not.toBeDisabled();
        expect(saveButton()).toBeDisabled();
    });

    test("儲存失敗顯示錯誤並可重試", async () => {
        setTeacherClassCodes.mockRejectedValueOnce(new Error("沒有權限"));
        await renderIt();
        fireEvent.click(screen.getByRole("button", { name: "E5" }));
        await act(async () => { fireEvent.click(saveButton()); });
        expect(screen.getByRole("alert")).toHaveTextContent("沒有權限");
        expect(saveButton()).not.toBeDisabled();
    });

    test("取消全部班級時先確認，按取消就不送出", async () => {
        window.confirm = jest.fn(() => false);
        await renderIt();
        fireEvent.click(screen.getByRole("button", { name: "E3" }));
        fireEvent.click(saveButton());
        expect(window.confirm).toHaveBeenCalled();
        expect(setTeacherClassCodes).not.toHaveBeenCalled();
    });

    test("讀取失敗顯示錯誤；切換教師途中舊結果不會覆蓋", async () => {
        getTeacherClassCodes.mockRejectedValueOnce(new Error("讀取失敗"));
        const view = await renderIt();
        expect(screen.getByRole("alert")).toHaveTextContent("讀取失敗");
        let resolveOld;
        getTeacherClassCodes.mockReturnValueOnce(new Promise(r => { resolveOld = r; })).mockResolvedValueOnce({ class_codes: ["E7"] });
        view.rerender(<TeacherClassPermissions teacherId="t2" />);
        view.rerender(<TeacherClassPermissions teacherId="t3" />);
        await act(async () => {});
        await act(async () => resolveOld({ class_codes: ["E1"] }));
        expect(screen.getByRole("button", { name: "E7" })).toHaveAttribute("aria-pressed", "true");
        expect(screen.getByRole("button", { name: "E1" })).toHaveAttribute("aria-pressed", "false");
    });

    test("disabled 時所有按鈕停用", async () => {
        await renderIt({ disabled: true });
        screen.getAllByRole("button").forEach(button => expect(button).toBeDisabled());
    });

    test("儲存途中卸載不會崩潰", async () => {
        let resolve;
        setTeacherClassCodes.mockReturnValue(new Promise(r => { resolve = r; }));
        const view = await renderIt();
        fireEvent.click(screen.getByRole("button", { name: "E1" }));
        fireEvent.click(saveButton());
        view.unmount();
        await act(async () => resolve({ class_codes: ["E1", "E3"] }));
    });
});
