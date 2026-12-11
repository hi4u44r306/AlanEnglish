import React from "react";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import { MemoryRouter } from "react-router-dom";
import TrialLesson from "./TrialLesson";
import useTrialSpeaking from "../../hooks/useTrialSpeaking";

jest.mock("../../hooks/useTrialSpeaking", () => ({ __esModule: true, default: jest.fn(), heardExpectedWord: jest.fn() }));
const speaking = overrides => ({ status: "idle", heard: "", message: "", start: jest.fn(), stop: jest.fn(), reset: jest.fn(), ...overrides });

describe("TrialLesson audio edge cases", () => {
    const originalSpeech = window.speechSynthesis;
    const originalUtterance = window.SpeechSynthesisUtterance;
    let order;

    beforeEach(() => {
        order = [];
        window.speechSynthesis = { cancel: jest.fn(() => order.push("cancel")), speak: jest.fn(utterance => order.push(`speak:${utterance.text}`)) };
        window.SpeechSynthesisUtterance = function Utterance(text) { this.text = text; };
        useTrialSpeaking.mockReturnValue(speaking());
    });

    afterEach(() => {
        cleanup();
        window.speechSynthesis = originalSpeech;
        window.SpeechSynthesisUtterance = originalUtterance;
    });

    const renderPage = () => render(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><TrialLesson /></MemoryRouter>);

    it("rapid taps on 聽一次 cancel the previous sentence each time, so voices never overlap", () => {
        renderPage();
        const listen = screen.getByRole("button", { name: /聽一次/ });
        fireEvent.click(listen);
        fireEvent.click(listen);
        fireEvent.click(listen);
        expect(order).toEqual([
            "cancel", "speak:What color is the apple?",
            "cancel", "speak:What color is the apple?",
            "cancel", "speak:What color is the apple?"
        ]);
    });

    it("leaving the page stops the example voice", () => {
        const view = renderPage();
        fireEvent.click(screen.getByRole("button", { name: /聽一次/ }));
        window.speechSynthesis.cancel.mockClear();
        view.unmount();
        expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(1);
    });

    it("regression: moving to the next question stops the previous question's sentence", () => {
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: "看答案" }));
        fireEvent.click(screen.getByRole("button", { name: /聽一次/ }));
        window.speechSynthesis.cancel.mockClear();
        fireEvent.click(screen.getByRole("button", { name: /下一題/ }));
        expect(window.speechSynthesis.cancel).toHaveBeenCalledTimes(1);
        expect(screen.getByText("What color is the banana?")).toBeInTheDocument();
    });

    it("regression: pressing the microphone silences the example voice before recording starts", () => {
        const idle = speaking({ start: jest.fn(() => order.push("record")) });
        useTrialSpeaking.mockReturnValue(idle);
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: /聽一次/ }));
        fireEvent.click(screen.getByRole("button", { name: /按一下，開口說/ }));
        expect(order.slice(-2)).toEqual(["cancel", "record"]);
        expect(idle.start).toHaveBeenCalledWith("red");
    });

    it("說完了 calls stop on the recogniser", () => {
        const recording = speaking({ status: "recording" });
        useTrialSpeaking.mockReturnValue(recording);
        renderPage();
        fireEvent.click(screen.getByRole("button", { name: /說完了/ }));
        expect(recording.stop).toHaveBeenCalledTimes(1);
    });

    it("the microphone button is locked while preparing or checking, and a microphone error offers 再說一次", () => {
        useTrialSpeaking.mockReturnValue(speaking({ status: "preparing", message: "正在準備麥克風…" }));
        const view = renderPage();
        expect(screen.getByRole("button", { name: /按一下，開口說/ })).toBeDisabled();
        useTrialSpeaking.mockReturnValue(speaking({ status: "checking" }));
        view.rerender(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><TrialLesson /></MemoryRouter>);
        expect(screen.getByRole("button", { name: /按一下，開口說/ })).toBeDisabled();
        const failed = speaking({ status: "error", message: "請允許使用麥克風。" });
        useTrialSpeaking.mockReturnValue(failed);
        view.rerender(<MemoryRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}><TrialLesson /></MemoryRouter>);
        expect(screen.getByRole("status")).toHaveTextContent("請允許使用麥克風");
        const again = screen.getByRole("button", { name: /再說一次/ });
        expect(again).toBeEnabled();
        fireEvent.click(again);
        expect(failed.start).toHaveBeenCalledWith("red");
    });

    it("without speechSynthesis (some in-app browsers) the 聽一次 button is hidden rather than broken", () => {
        window.speechSynthesis = undefined;
        renderPage();
        expect(screen.queryByRole("button", { name: /聽一次/ })).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("button", { name: "看答案" }));
        expect(() => fireEvent.click(screen.getByRole("button", { name: /下一題/ }))).not.toThrow();
    });
});
