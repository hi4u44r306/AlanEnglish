import React from "react";
import "@testing-library/jest-dom";
import { act, fireEvent, render, screen, waitFor } from "@testing-library/react";
import { Link, Route, Routes, useLocation, useNavigate } from "react-router-dom";
import GuardedBrowserRouter from "./GuardedBrowserRouter";
import { APP_ROUTER_FUTURE } from "./routerFuture";

const Probe = () => <output aria-label="目前路徑">{useLocation().pathname}</output>;
const Buttons = () => {
    const navigate = useNavigate();
    return (
        <>
            <Link to="/two">第二頁</Link>
            <button type="button" onClick={() => navigate("/three")}>程式換頁</button>
            <button type="button" onClick={() => navigate(-1)}>返回</button>
        </>
    );
};

const mount = () => render(
    <GuardedBrowserRouter future={APP_ROUTER_FUTURE}>
        <Buttons />
        <Probe />
        <Routes><Route path="*" element={null} /></Routes>
    </GuardedBrowserRouter>
);
const path = () => screen.getByLabelText("目前路徑").textContent;

beforeEach(() => {
    window.history.replaceState(null, "", "/one");
    jest.spyOn(window, "confirm").mockReturnValue(true);
});
afterEach(() => jest.restoreAllMocks());

describe("GuardedBrowserRouter without unsaved changes", () => {
    it("links, programmatic navigation and browser back all move pages without asking", async () => {
        mount();
        expect(path()).toBe("/one");
        fireEvent.click(screen.getByRole("link", { name: "第二頁" }));
        await waitFor(() => expect(path()).toBe("/two"));
        expect(window.location.pathname).toBe("/two");
        fireEvent.click(screen.getByRole("button", { name: "程式換頁" }));
        await waitFor(() => expect(path()).toBe("/three"));
        act(() => window.history.back());
        await waitFor(() => expect(path()).toBe("/two"));
        fireEvent.click(screen.getByRole("button", { name: "返回" }));
        await waitFor(() => expect(path()).toBe("/one"));
        expect(window.confirm).not.toHaveBeenCalled();
    });
});
