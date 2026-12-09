import React from "react";
import { render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import Showcase from "./Showcase";

jest.mock("../fragment/ShowcaseNavbar", () => () => <nav aria-label="公開網站導覽" />);
jest.mock("../../auth/AuthContext", () => ({ useAuth: () => ({ isAuthenticated: false, role: null }) }));

describe("Showcase", () => {
    it("presents the core learning features and recorded learning journey", () => {
        render(<MemoryRouter><Showcase /></MemoryRouter>);

        expect(screen.getByRole("heading", { name: "英文班教材與聽力音檔" })).toBeInTheDocument();
        // 首頁在 #508 精簡後只留三項核心功能，名稱改為「口說大挑戰」。
        expect(screen.getByRole("heading", { name: "老師發布的班級作業" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "口說大挑戰" })).toBeInTheDocument();
        expect(screen.getByRole("heading", { name: "課堂延伸到家裡，進步看得見。" })).toBeInTheDocument();
        expect(screen.getByText("老師可以追蹤學習歷程與完成狀態")).toBeInTheDocument();
    });

    it("presents a product introduction without trial, plan, add-on, or store promotion", () => {
        render(<MemoryRouter><Showcase /></MemoryRouter>);

        expect(screen.queryByText("CHOOSE YOUR PLAN")).not.toBeInTheDocument();
        expect(screen.queryByText("PLAN COMPARISON")).not.toBeInTheDocument();
        expect(screen.queryByText(/NT\$299|NT\$499|NT\$798|NT\$2,800/)).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: "教材商城" })).not.toBeInTheDocument();
        expect(screen.queryByText("現在可以購買實體教材嗎？")).not.toBeInTheDocument();
        expect(screen.queryByText("平台方案與 AI 加購的價格是多少？")).not.toBeInTheDocument();
        expect(screen.queryByText(/免費試用|7 天試用|7 天免費試用/)).not.toBeInTheDocument();
        expect(screen.queryByRole("link", { name: /免費試用|免費體驗/ })).not.toBeInTheDocument();
        screen.getAllByRole("link", { name: /已有帳號？登入/ }).forEach(link => expect(link).toHaveAttribute("href", "/login"));
        // 公開首頁的主要入口是免費試一課，登入放在次要按鈕。
        screen.getAllByRole("link", { name: /免費試一課/ }).forEach(link => expect(link).toHaveAttribute("href", "/try"));
        expect(screen.getByRole("heading", { name: "口說大挑戰" })).toBeInTheDocument();
    });
});
