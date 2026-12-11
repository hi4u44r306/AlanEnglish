import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { MemoryRouter, useLocation } from "react-router-dom";
import MaterialsNavigator from "./MaterialsNavigator";
import { createBasicReadingCategory } from "../../constants/basicReadingCatalog";

const LocationProbe = () => <output aria-label="目前路徑">{useLocation().pathname}</output>;
const path = () => screen.getByLabelText("目前路徑").textContent;

const basicBooks = [400, 800].flatMap(level => [1, 2, 3].map(number => ({ id: `br-${level}-${number}`, code: `BasicReading_${level}_${number}`, name: `BR ${level}-${number}` })));
const categories = [
    createBasicReadingCategory(basicBooks),
    { id: "wb", name: "習作本", books: [{ id: "w1", code: "Workbook_1", name: "Workbook 1" }, { id: "w2", code: "Workbook_2", name: "Workbook 2", path: "/student/books/custom-w2" }] }
];

const renderNavigator = (props = {}, initialPath = "/student/dashboard") => {
    const onNavigate = jest.fn();
    const view = render(
        <MemoryRouter initialEntries={[initialPath]}>
            <MaterialsNavigator categories={categories} onNavigate={onNavigate} {...props} />
            <LocationProbe />
        </MemoryRouter>
    );
    return { ...view, onNavigate };
};

describe("MaterialsNavigator buttons", () => {
    it("category → book navigates and tells the parent to close", () => {
        const { onNavigate } = renderNavigator();
        fireEvent.click(screen.getByRole("button", { name: "開啟習作本，2 本教材" }));
        expect(screen.getByText("選擇冊別")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("link", { name: /Workbook 1/ }));
        expect(path()).toBe("/student/books/Workbook_1");
        expect(onNavigate).toHaveBeenCalledWith("/student/books/Workbook_1");
    });

    it("uses a book's own path when it has one", () => {
        renderNavigator();
        fireEvent.click(screen.getByRole("button", { name: "開啟習作本，2 本教材" }));
        fireEvent.click(screen.getByRole("link", { name: /Workbook 2/ }));
        expect(path()).toBe("/student/books/custom-w2");
    });

    it("Basic Reading → level → book, with working back buttons at every step", () => {
        const { onNavigate } = renderNavigator();
        fireEvent.click(screen.getByRole("button", { name: "開啟Basic Reading，6 本教材" }));
        expect(screen.getByRole("button", { name: /^400/ })).toBeInTheDocument();
        expect(screen.queryByRole("button", { name: /^1200/ })).not.toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: /^800/ }));
        expect(screen.getByText("Basic Reading 800")).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "選擇程度" }));
        expect(screen.getByRole("button", { name: /^400/ })).toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "全部教材" }));
        expect(screen.getByRole("button", { name: "開啟習作本，2 本教材" })).toBeInTheDocument();

        fireEvent.click(screen.getByRole("button", { name: "開啟Basic Reading，6 本教材" }));
        fireEvent.click(screen.getByRole("button", { name: /^400/ }));
        fireEvent.click(screen.getByRole("link", { name: /第 2 冊/ }));
        expect(path()).toBe("/student/books/BasicReading_400_2");
        expect(onNavigate).toHaveBeenCalledTimes(1);
    });

    it("back from a category list returns to the root", () => {
        renderNavigator();
        fireEvent.click(screen.getByRole("button", { name: "開啟習作本，2 本教材" }));
        fireEvent.click(screen.getByRole("button", { name: "全部教材" }));
        expect(screen.getByLabelText("選擇教材分類")).toBeInTheDocument();
    });

    it("a new resetToken returns to the root (menu reopened)", () => {
        const { rerender } = renderNavigator({ resetToken: 1 });
        fireEvent.click(screen.getByRole("button", { name: "開啟習作本，2 本教材" }));
        rerender(<MemoryRouter><MaterialsNavigator categories={categories} resetToken={2} /></MemoryRouter>);
        expect(screen.getByLabelText("選擇教材分類")).toBeInTheDocument();
    });

    it("marks the current book as the active page", () => {
        renderNavigator({}, "/student/books/Workbook_1");
        fireEvent.click(screen.getByRole("button", { name: "開啟習作本，2 本教材" }));
        expect(screen.getByRole("link", { name: /Workbook 1/ })).toHaveAttribute("aria-current", "page");
        expect(screen.getByRole("link", { name: /Workbook 2/ })).not.toHaveAttribute("aria-current");
    });

    it("works from the keyboard", async () => {
        const user = userEvent.setup();
        renderNavigator();
        screen.getByRole("button", { name: "開啟習作本，2 本教材" }).focus();
        await user.keyboard("{Enter}");
        screen.getByRole("link", { name: /Workbook 1/ }).focus();
        await user.keyboard("{Enter}");
        expect(path()).toBe("/student/books/Workbook_1");
    });

    it.each([
        [{ loading: true }, "教材載入中..."],
        [{ navError: "boom" }, "教材暫時無法載入"],
        [{ categories: [] }, "目前沒有可使用的教材"]
    ])("shows a status instead of dead buttons (%o)", (props, text) => {
        renderNavigator(props);
        expect(screen.getByText(text)).toBeInTheDocument();
        expect(screen.queryByRole("button")).not.toBeInTheDocument();
    });
});
