import React from "react";
import "@testing-library/jest-dom";
import { fireEvent, render, screen } from "@testing-library/react";
import { Link, MemoryRouter, Route, Routes, useNavigate } from "react-router-dom";
import RouteScrollToTop from "./RouteScrollToTop";

const Controls = () => {
    const navigate = useNavigate();
    return (
        <>
            <Link to="/b">去 B</Link>
            <Link to="/a?tab=2">同頁換分頁</Link>
            <button type="button" onClick={() => navigate(-1)}>上一頁</button>
        </>
    );
};

beforeEach(() => { window.scrollTo = jest.fn(); });

describe("RouteScrollToTop interactions", () => {
    it("scrolls to top on link clicks and on browser back, but not when only the query string changes", () => {
        render(
            <MemoryRouter initialEntries={["/a"]}>
                <RouteScrollToTop />
                <Controls />
                <Routes><Route path="*" element={null} /></Routes>
            </MemoryRouter>
        );
        expect(window.scrollTo).toHaveBeenCalledTimes(1);
        fireEvent.click(screen.getByRole("link", { name: "去 B" }));
        expect(window.scrollTo).toHaveBeenCalledTimes(2);
        fireEvent.click(screen.getByRole("button", { name: "上一頁" }));
        expect(window.scrollTo).toHaveBeenCalledTimes(3);
        fireEvent.click(screen.getByRole("link", { name: "同頁換分頁" }));
        expect(window.scrollTo).toHaveBeenCalledTimes(3);
        expect(window.scrollTo).toHaveBeenLastCalledWith({ top: 0, left: 0, behavior: "auto" });
    });
});
