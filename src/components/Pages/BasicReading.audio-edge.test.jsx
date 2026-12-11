import React from "react";
import { act, cleanup, fireEvent, render, screen, waitFor } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import BasicReading from "./BasicReading";

const jsonResponse = (body, status = 200) => ({ ok: status >= 200 && status < 300, status, json: async () => body });
const catalog = {
    collections: [
        { id: "br400_1", level: 400, book: 1, title: "Basic Reading 400 第 1 冊", trackCount: 3 },
        { id: "br400_2", level: 400, book: 2, title: "Basic Reading 400 第 2 冊", trackCount: 2 }
    ]
};

const renderPage = () => render(
    <MemoryRouter initialEntries={["/basic-reading/400"]} future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
        <Routes><Route path="/basic-reading/:level" element={<BasicReading />} /></Routes>
    </MemoryRouter>
);

describe("Basic Reading player audio edge cases", () => {
    let tokenRequests;
    let playSpy;
    let pauseSpy;
    let loadSpy;

    beforeEach(() => {
        tokenRequests = {};
        playSpy = jest.spyOn(window.HTMLMediaElement.prototype, "play").mockImplementation(() => Promise.resolve());
        pauseSpy = jest.spyOn(window.HTMLMediaElement.prototype, "pause").mockImplementation(() => {});
        loadSpy = jest.spyOn(window.HTMLMediaElement.prototype, "load").mockImplementation(() => {});
        global.fetch = jest.fn(url => {
            if (url === "/api/basic-reading/catalog") return Promise.resolve(jsonResponse(catalog));
            const match = String(url).match(/collection=([^&]+)/);
            if (match) return new Promise((resolve, reject) => { (tokenRequests[match[1]] ||= []).push({ resolve, reject }); });
            return Promise.resolve(jsonResponse({ error: "not found" }, 404));
        });
    });

    afterEach(() => { cleanup(); jest.restoreAllMocks(); });

    const grantToken = async (collectionId, index = 0) => {
        await act(async () => { tokenRequests[collectionId][index].resolve(jsonResponse({ token: `tok-${collectionId}`, expires: 4102444800 })); });
    };
    const chooseBook = async name => {
        await act(async () => { fireEvent.click(screen.getByRole("button", { name })); });
    };
    const player = () => document.querySelector("audio");

    it("regression: a slow token for the previous book does not replace the book the child just chose", async () => {
        renderPage();
        await screen.findByRole("button", { name: "第一冊 3 軌" });
        await chooseBook("第一冊 3 軌");
        await chooseBook("第二冊 2 軌");
        await grantToken("br400_2");
        await grantToken("br400_1");
        expect(screen.getByRole("heading", { name: "Basic Reading 400 第 2 冊" })).toBeInTheDocument();
        expect(player()).toHaveAttribute("src", expect.stringContaining("/audio/br400_2/Track1.mp3"));
        expect(player().getAttribute("src")).not.toContain("br400_1");
        expect(playSpy).not.toHaveBeenCalled();
        expect(screen.getByRole("button", { name: "播放 Track 2" })).toBeEnabled();
    });

    it("regression: switching book while a track is still fetching its link does not autoplay the old book", async () => {
        renderPage();
        await screen.findByRole("button", { name: "第一冊 3 軌" });
        await chooseBook("第一冊 3 軌");
        await grantToken("br400_1");
        // 強制重新取網址：模擬音檔錯誤後的重新整理，期間孩子換到第二冊。
        await act(async () => { fireEvent.error(player()); });
        await chooseBook("第二冊 2 軌");
        await grantToken("br400_2");
        await grantToken("br400_1", 1);
        expect(player()).toHaveAttribute("src", expect.stringContaining("/audio/br400_2/Track1.mp3"));
        expect(screen.queryByText("正在準備音檔…")).not.toBeInTheDocument();
    });

    it("choosing another book pauses the track that is playing", async () => {
        renderPage();
        await screen.findByRole("button", { name: "第一冊 3 軌" });
        await chooseBook("第一冊 3 軌");
        await grantToken("br400_1");
        pauseSpy.mockClear();
        await chooseBook("第二冊 2 軌");
        expect(pauseSpy).toHaveBeenCalledTimes(1);
    });

    it("token service failure shows an error and does not leave the buttons stuck", async () => {
        renderPage();
        await screen.findByRole("button", { name: "第一冊 3 軌" });
        await chooseBook("第一冊 3 軌");
        expect(screen.getByRole("button", { name: "播放 Track 2" })).toBeDisabled();
        await act(async () => { tokenRequests.br400_1[0].resolve(jsonResponse({ error: "音檔服務暫時無法使用" }, 503)); });
        expect(screen.getByRole("alert")).toHaveTextContent("音檔服務暫時無法使用");
        expect(screen.getByRole("button", { name: "播放 Track 2" })).toBeEnabled();
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "播放 Track 2" })); });
        await grantToken("br400_1", 1);
        expect(player()).toHaveAttribute("src", expect.stringContaining("/audio/br400_1/Track2.mp3"));
        expect(playSpy).toHaveBeenCalledTimes(1);
    });

    it("iPhone autoplay rejection (NotAllowedError) leaves the player usable without an unhandled error", async () => {
        playSpy.mockImplementation(() => Promise.reject(Object.assign(new Error("not allowed"), { name: "NotAllowedError" })));
        renderPage();
        await screen.findByRole("button", { name: "第一冊 3 軌" });
        await chooseBook("第一冊 3 軌");
        await grantToken("br400_1");
        await act(async () => { fireEvent.click(screen.getByRole("button", { name: "播放 Track 2" })); });
        expect(playSpy).toHaveBeenCalledTimes(1);
        expect(screen.queryByText("正在準備音檔…")).not.toBeInTheDocument();
        expect(screen.getByRole("button", { name: "播放 Track 3" })).toBeEnabled();
        expect(player()).toHaveAttribute("controls");
    });

    it("rapid taps on tracks keep a single player element, so two tracks never sound together", async () => {
        renderPage();
        await screen.findByRole("button", { name: "第一冊 3 軌" });
        await chooseBook("第一冊 3 軌");
        await grantToken("br400_1");
        await act(async () => {
            fireEvent.click(screen.getByRole("button", { name: "播放 Track 2" }));
            fireEvent.click(screen.getByRole("button", { name: "播放 Track 3" }));
            fireEvent.click(screen.getByRole("button", { name: "播放 Track 3" }));
        });
        expect(document.querySelectorAll("audio")).toHaveLength(1);
        expect(loadSpy).toHaveBeenCalledTimes(3);
        expect(player()).toHaveAttribute("src", expect.stringContaining("/Track3.mp3"));
        expect(screen.getByRole("button", { name: "下一首" })).toBeDisabled();
    });

    it("regression: a broken audio link is refreshed once, and a second failure tells the child plainly instead of refreshing forever", async () => {
        renderPage();
        await screen.findByRole("button", { name: "第一冊 3 軌" });
        await chooseBook("第一冊 3 軌");
        await grantToken("br400_1");
        await act(async () => { fireEvent.error(player()); });
        expect(tokenRequests.br400_1).toHaveLength(2);
        await grantToken("br400_1", 1);
        await act(async () => { fireEvent.error(player()); });
        await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent("音檔暫時無法播放"));
        // 不會無限重取網址。
        expect(tokenRequests.br400_1).toHaveLength(2);
    });

    it("leaving the page while the link is loading does not start playback later", async () => {
        const view = renderPage();
        await screen.findByRole("button", { name: "第一冊 3 軌" });
        await chooseBook("第一冊 3 軌");
        view.unmount();
        await grantToken("br400_1");
        expect(playSpy).not.toHaveBeenCalled();
    });
});
