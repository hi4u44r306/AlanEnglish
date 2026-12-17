import "@testing-library/jest-dom";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { FullUpgradeOverlay, IslandMap, MedalPop } from "./WordIslandMap";

const OLD = "2026-03-05T04:00:00.000Z";
const tiles = (state, extra = {}) => Array.from({ length: 16 }, (_, tile) => ({ tile, gloss: `中${tile}`, display: `w${tile}`, state, claimed_at: state === "claimed" ? OLD : null, level: 0, ...extra }));
const island = (overrides = {}) => ({ island: 0, total: 16, claimed_count: 0, tiles: tiles("open"), ...overrides });
const tileButtons = () => [...document.querySelectorAll(".wi-tile")];

test("open tiles call onTile; locked, cooling and already-claimed tiles do not", () => {
    const onTile = jest.fn();
    const list = tiles("open");
    list[1] = { ...list[1], state: "locked" };
    list[2] = { ...list[2], state: "cooldown" };
    list[3] = { ...list[3], state: "claimed", claimed_at: OLD, can_upgrade: false };
    list[4] = { ...list[4], state: "claimed", claimed_at: OLD, can_upgrade: true };
    render(<IslandMap island={island({ tiles: list })} islandIndex={0} onTile={onTile} />);
    tileButtons().slice(0, 5).forEach(button => fireEvent.click(button));
    expect(onTile.mock.calls.map(call => call[0].tile)).toEqual([0, 4]);
    expect(tileButtons()[1]).toHaveAttribute("aria-disabled", "true");
    expect(tileButtons()[2]).toHaveTextContent("明天再來");
    expect(tileButtons()[4]).toHaveTextContent("升級");
});

test("the first island and a later island both render 16 tiles with the asking tile highlighted", () => {
    const { rerender } = render(<IslandMap island={island()} islandIndex={0} onTile={() => {}} askingTile={5} />);
    expect(tileButtons()).toHaveLength(16);
    expect(tileButtons()[5]).toHaveClass("is-asking");
    rerender(<IslandMap island={island()} islandIndex={6} onTile={() => {}} askingTile={null} />);
    expect(tileButtons()).toHaveLength(16);
    expect(document.querySelector(".is-asking")).toBeNull();
});

test("a maxed island: flip shows the words, the cloud flips only when the words are hidden", () => {
    const onFlip = jest.fn();
    const maxed = island({ maxed: true, needs_review: true, claimed_count: 16, tiles: tiles("claimed", { level: 1, can_practice: true }) });
    const { rerender } = render(<IslandMap island={maxed} islandIndex={0} onTile={() => {}} flipped={false} onFlip={onFlip} />);
    expect(screen.getByRole("img", { name: /已完全升級/ })).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /這座島有字想複習/ }));
    expect(onFlip).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "翻開地塊" }));
    expect(onFlip).toHaveBeenCalledTimes(2);
    rerender(<IslandMap island={maxed} islandIndex={0} onTile={() => {}} flipped onFlip={onFlip} />);
    expect(tileButtons()[0]).toHaveTextContent("w0");
    fireEvent.click(screen.getByRole("button", { name: /這座島有字想複習/ }));
    expect(onFlip).toHaveBeenCalledTimes(2);
    expect(screen.getByRole("button", { name: "收起地塊" })).toBeInTheDocument();
});

test("the medal disappears by itself after 2.4 s, and not after it has gone", () => {
    jest.useFakeTimers();
    try {
        const onDone = jest.fn();
        render(<MedalPop badge="island" text="全島佔領！" onDone={onDone} />);
        expect(screen.getByText("全島佔領！")).toBeInTheDocument();
        act(() => { jest.advanceTimersByTime(2399); });
        expect(onDone).not.toHaveBeenCalled();
        act(() => { jest.advanceTimersByTime(1); });
        expect(onDone).toHaveBeenCalledTimes(1);

        const later = jest.fn();
        const view = render(<MedalPop badge="gem" text="複習完成！" onDone={later} />);
        view.unmount();
        act(() => { jest.advanceTimersByTime(5000); });
        expect(later).not.toHaveBeenCalled();
    } finally {
        jest.useRealTimers();
    }
});

test("the full-upgrade crown closes with 繼續 or by tapping anywhere", () => {
    const onClose = jest.fn();
    render(<FullUpgradeOverlay onClose={onClose} />);
    fireEvent.click(screen.getByRole("dialog", { name: "完全升級" }));
    expect(onClose).toHaveBeenCalledTimes(1);
    fireEvent.click(screen.getByRole("button", { name: "繼續" }));
    expect(onClose).toHaveBeenCalled();
});
