import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import "@testing-library/jest-dom";
import AssignmentCopyEditor, { copyItemProblems } from "./AssignmentCopyEditor";

const books = [{ id: 1, name: "測試教材一" }, { id: 2, name: "測試教材二" }];
const tracks = [
    { id: 11, book_id: 1, page: "P1" },
    { id: 12, book_id: 1, page: "P2" },
    { id: 21, book_id: 2, page: "Q1" }
];
const pages = [
    { id: 101, book_id: 1, status: "published", page_label: "第一頁", version: 2, pronunciation_prompts: ["apple", "ball"] },
    { id: 102, book_id: 1, status: "draft", page_label: "草稿頁" },
    { id: 103, book_id: 1, status: "published", page_label: "第三頁" }
];
const aiMaterials = [{ id: 501, title: "測試題組" }];

const listening = { item_type: "listening", book_id: 1, track_ids: [11], required_listens: 2 };
const aiQuiz = { item_type: "ai_quiz", book_id: 1, page_content_ids: [101], ai_material_id: 501, passing_score: 80 };
const pron = { item_type: "pronunciation", book_id: 1, page_content_ids: [101], prompt_keys: ["101:apple"], completion_mode: "practice", target_score: null, max_scored_attempts: 3 };

function Harness({ initial, onChangeSpy, disabled }) {
    const [items, setItems] = useState(initial);
    return <AssignmentCopyEditor items={items} books={books} tracks={tracks} pages={pages} aiMaterials={aiMaterials} disabled={disabled}
        onChange={next => { onChangeSpy?.(next); setItems(next); }} />;
}

describe("copyItemProblems", () => {
    it("returns no problems for valid items", () => {
        expect(copyItemProblems([listening, aiQuiz, pron], books, tracks, pages, aiMaterials)).toEqual([]);
    });

    it("flags missing book, missing tracks, unpublished pages, missing AI set and stale prompts", () => {
        const problems = copyItemProblems([
            { ...listening, book_id: 9 },
            { ...listening, track_ids: [] },
            { ...aiQuiz, page_content_ids: [102], ai_material_id: 999 },
            { ...pron, prompt_keys: ["101:zebra"] }
        ], books, tracks, pages, aiMaterials);
        expect(problems).toEqual(expect.arrayContaining([
            "活動 1：教材不在本班目前教材中，請重新選擇。",
            "活動 1：音檔不存在、已停用或未選擇，請重新選擇。",
            "活動 2：音檔不存在、已停用或未選擇，請重新選擇。",
            "活動 3：部分頁面來源已停用或未核准，請重新選擇。",
            "活動 3：原 AI 題組目前不可用，請選擇自己的已檢閱題組。",
            "活動 4：發音提示已變更或未選擇，請重新選擇。"
        ]));
    });
});

describe("AssignmentCopyEditor", () => {
    it("shows problems in a status area", () => {
        render(<Harness initial={[{ ...listening, track_ids: [] }]} />);
        expect(screen.getByRole("status")).toHaveTextContent("音檔不存在");
    });

    it("listening: clear button, checkbox toggle, listens input and book change all update items", () => {
        const spy = jest.fn();
        render(<Harness initial={[listening]} onChangeSpy={spy} />);
        fireEvent.click(screen.getByRole("button", { name: "清除音檔選擇" }));
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ track_ids: [] })]);
        fireEvent.click(screen.getByRole("checkbox", { name: "P2" }));
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ track_ids: [12] })]);
        fireEvent.change(screen.getByLabelText("活動 1 每檔聆聽次數"), { target: { value: "4" } });
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ required_listens: 4 })]);
        fireEvent.change(screen.getByLabelText("活動 1 教材"), { target: { value: "2" } });
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ book_id: 2, track_ids: [] })]);
        expect(screen.getByRole("checkbox", { name: "Q1" })).toBeInTheDocument();
    });

    it("ai quiz: page toggle, clear pages, AI set and passing score update", () => {
        const spy = jest.fn();
        render(<Harness initial={[aiQuiz]} onChangeSpy={spy} />);
        expect(screen.queryByText(/草稿頁/)).not.toBeInTheDocument();
        fireEvent.click(screen.getByRole("checkbox", { name: /第三頁/ }));
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ page_content_ids: [101, 103] })]);
        fireEvent.click(screen.getByRole("button", { name: "清除頁面選擇" }));
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ page_content_ids: [], prompt_keys: [] })]);
        fireEvent.change(screen.getByLabelText("活動 1 AI 題組"), { target: { value: "501" } });
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ ai_material_id: 501 })]);
        fireEvent.change(screen.getByLabelText("活動 1 達標分數"), { target: { value: "90" } });
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ passing_score: 90 })]);
    });

    it("pronunciation: prompt toggle, completion mode, target score, attempts; unselecting page drops its prompts", () => {
        const spy = jest.fn();
        render(<Harness initial={[pron]} onChangeSpy={spy} />);
        fireEvent.click(screen.getByRole("checkbox", { name: "第一頁 · ball" }));
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ prompt_keys: ["101:apple", "101:ball"] })]);
        fireEvent.change(screen.getByLabelText("活動 1 發音完成方式"), { target: { value: "target_score" } });
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ completion_mode: "target_score", target_score: 80 })]);
        fireEvent.change(screen.getByLabelText("活動 1 發音達標分數"), { target: { value: "70" } });
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ target_score: 70 })]);
        fireEvent.change(screen.getByLabelText("活動 1 最多評分次數"), { target: { value: "2" } });
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ max_scored_attempts: 2 })]);
        fireEvent.click(screen.getByRole("checkbox", { name: /第一頁 · 第 2 版/ }));
        expect(spy).toHaveBeenLastCalledWith([expect.objectContaining({ page_content_ids: [], prompt_keys: [] })]);
    });

    it("remove button removes only that activity", () => {
        const spy = jest.fn();
        render(<Harness initial={[listening, aiQuiz]} onChangeSpy={spy} />);
        fireEvent.click(screen.getAllByRole("button", { name: "移除此活動" })[0]);
        expect(spy).toHaveBeenLastCalledWith([aiQuiz]);
        expect(screen.getAllByRole("button", { name: "移除此活動" })).toHaveLength(1);
    });

    it("disabled locks all controls", () => {
        render(<Harness initial={[listening]} disabled />);
        expect(screen.getByRole("button", { name: "移除此活動" })).toBeDisabled();
        expect(screen.getByLabelText("活動 1 教材")).toBeDisabled();
    });

    it("unknown original book/AI set shows the 'not available' option", () => {
        render(<Harness initial={[{ ...aiQuiz, book_id: 9, ai_material_id: 999 }]} />);
        expect(screen.getByRole("option", { name: "原教材已不可用" })).toBeInTheDocument();
        expect(screen.getByRole("option", { name: "原題組已不可用" })).toBeInTheDocument();
    });
});
