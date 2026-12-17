import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { useAuth } from "../../auth/AuthContext";
import * as service from "../../services/wordIslandReportService";
import TeacherWordIsland from "./TeacherWordIsland";

jest.mock("../../auth/AuthContext", () => ({ useAuth: jest.fn() }));
jest.mock("../../services/wordIslandReportService", () => ({
    getWordIslandReportBootstrap: jest.fn(),
    getWordIslandClassOverview: jest.fn()
}));

const student = (id, name, extra = {}) => ({
    student_id: id, name, recorded_to_account: true, claimed_total: 5, upgraded_total: 2, review_total: 0,
    inactive_days: 1, status_code: "normal", current: { level: 1, island: 1, claimed: 5, total: 16, all_done: false },
    per_level: [{ level: 1, claimed: 5, upgraded: 2, islands_total: 5, islands_full: 0, review_islands: 0 }], ...extra
});
const overview = (code, names) => ({
    class_code: code, generated_at: "2026-11-18T04:00:00.000Z",
    totals: { students: names.length, recorded: names.length, never_played: 0, inactive_7_days: 0 },
    students: names.map((name, index) => student(index + 1, name))
});
const deferred = () => {
    let resolve;
    let reject;
    const promise = new Promise((res, rej) => { resolve = res; reject = rej; });
    return { promise, resolve, reject };
};
const teacher = { uid: "teacher-1" };

let errorSpy;
beforeEach(() => {
    service.getWordIslandReportBootstrap.mockReset();
    service.getWordIslandClassOverview.mockReset();
    useAuth.mockReturnValue({ firebaseUser: teacher });
    errorSpy = jest.spyOn(console, "error");
});
afterEach(() => errorSpy.mockRestore());

test("a teacher sees only the classes the server authorised, and requests only those", async () => {
    service.getWordIslandReportBootstrap.mockResolvedValue({ classes: ["E3", "E7"] });
    service.getWordIslandClassOverview.mockImplementation((_, code) => Promise.resolve(overview(code, [`${code}學生`])));
    render(<TeacherWordIsland />);
    const group = await screen.findByRole("group", { name: "選擇班級" });
    expect([...group.querySelectorAll("button")].map(node => node.textContent)).toEqual(["E3", "E7"]);
    expect(await screen.findByText("E3學生")).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "E1" })).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: "E7" }));
    expect(await screen.findByText("E7學生")).toBeInTheDocument();
    expect(service.getWordIslandClassOverview.mock.calls.map(call => call[1])).toEqual(["E3", "E7"]);
    expect(service.getWordIslandReportBootstrap).toHaveBeenCalledWith(teacher);
});

test("regression: switching class quickly never shows the previous class's students under the new tab", async () => {
    service.getWordIslandReportBootstrap.mockResolvedValue({ classes: ["E1", "E3"] });
    const e1 = deferred();
    service.getWordIslandClassOverview
        .mockReturnValueOnce(e1.promise)
        .mockResolvedValueOnce(overview("E3", ["三班學生"]));
    render(<TeacherWordIsland />);
    fireEvent.click(await screen.findByRole("button", { name: "E3" }));
    expect(await screen.findByText("三班學生")).toBeInTheDocument();
    await act(async () => { e1.resolve(overview("E1", ["一班學生"])); });
    expect(screen.getByRole("button", { name: "E3" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByText("三班學生")).toBeInTheDocument();
    expect(screen.queryByText("一班學生")).not.toBeInTheDocument();
    expect(screen.getByText(/^E3 班/)).toBeInTheDocument();
});

test("loading → error → 重新整理 retries and shows the class", async () => {
    service.getWordIslandReportBootstrap.mockResolvedValue({ classes: ["E5"] });
    const first = deferred();
    service.getWordIslandClassOverview
        .mockReturnValueOnce(first.promise)
        .mockResolvedValueOnce(overview("E5", ["五班學生"]));
    render(<TeacherWordIsland />);
    expect(await screen.findByText("讀取中…")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "重新整理" })).toBeDisabled();
    await act(async () => { first.reject(new Error("單字島進度暫時讀不到")); });
    expect(screen.getByRole("alert")).toHaveTextContent("單字島進度暫時讀不到");
    fireEvent.click(screen.getByRole("button", { name: "重新整理" }));
    expect(await screen.findByText("五班學生")).toBeInTheDocument();
    expect(screen.queryByRole("alert")).not.toBeInTheDocument();
});

test("a bootstrap reply without a classes field is treated as no classes", async () => {
    service.getWordIslandReportBootstrap.mockResolvedValue({});
    render(<TeacherWordIsland />);
    expect(await screen.findByText(/你目前沒有可以查看的班級/)).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "重新整理" })).toBeDisabled();
    expect(service.getWordIslandClassOverview).not.toHaveBeenCalled();
});

test("leaving the page while the bootstrap or overview is loading does not log errors", async () => {
    const boot = deferred();
    service.getWordIslandReportBootstrap.mockReturnValueOnce(boot.promise);
    const view = render(<TeacherWordIsland />);
    view.unmount();
    await act(async () => { boot.resolve({ classes: ["E1"] }); });
    expect(service.getWordIslandClassOverview).not.toHaveBeenCalled();

    service.getWordIslandReportBootstrap.mockResolvedValueOnce({ classes: ["E1"] });
    const pending = deferred();
    service.getWordIslandClassOverview.mockReturnValueOnce(pending.promise);
    const second = render(<TeacherWordIsland />);
    await waitFor(() => expect(service.getWordIslandClassOverview).toHaveBeenCalled());
    second.unmount();
    await act(async () => { pending.resolve(overview("E1", ["一班學生"])); });
    expect(errorSpy).not.toHaveBeenCalled();
});

test("sorting by 最久沒玩 puts never-practised students last and the longest-idle first", async () => {
    service.getWordIslandReportBootstrap.mockResolvedValue({ classes: ["E1"] });
    service.getWordIslandClassOverview.mockResolvedValue({
        ...overview("E1", []),
        students: [
            student(1, "甲", { inactive_days: 2 }),
            student(2, "乙", { inactive_days: null, status_code: "never", current: null, per_level: [] }),
            student(3, "丙", { inactive_days: 40, status_code: "critical" })
        ]
    });
    render(<TeacherWordIsland />);
    await screen.findByText("甲");
    fireEvent.change(screen.getByRole("combobox"), { target: { value: "idle" } });
    expect([...document.querySelectorAll(".twi-student__head strong")].map(node => node.textContent)).toEqual(["丙", "甲", "乙"]);
    expect(screen.getByText("超過一個月沒玩")).toBeInTheDocument();
    expect(screen.getByText("還沒開始", { exact: false })).toBeInTheDocument();
});
