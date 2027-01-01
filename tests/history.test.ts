// @vitest-environment jsdom
import { afterEach, beforeEach, expect, it, vi } from "vitest";
import { addToHistory, clearHistory, loadHistory } from "@/lib/history";
import { cardinal } from "./fixtures";

const item = (id: string) => ({ id, savedAt: 1, photo: "data:,", species: cardinal });

beforeEach(() => localStorage.clear());
afterEach(() => vi.restoreAllMocks());

it("returns the newest find first", () => {
  addToHistory(item("a"));
  addToHistory(item("b"));
  expect(loadHistory().map((i) => i.id)).toEqual(["b", "a"]);
});

it("keeps the latest 20 finds", () => {
  for (let i = 0; i < 25; i++) addToHistory(item(String(i)));
  const ids = loadHistory().map((i) => i.id);
  expect(ids).toHaveLength(20);
  expect(ids[0]).toBe("24");
});

it("survives damaged storage", () => {
  localStorage.setItem("naturelens.history", "{not json");
  expect(loadHistory()).toEqual([]);
  localStorage.setItem("naturelens.history", JSON.stringify([{ id: "bad" }, item("good")]));
  expect(loadHistory().map((i) => i.id)).toEqual(["good"]);
});

it("drops the oldest finds when storage is full", () => {
  addToHistory(item("old"));
  const original = Storage.prototype.setItem;
  vi.spyOn(Storage.prototype, "setItem").mockImplementation(function (this: Storage, key, value) {
    if (JSON.parse(value).length > 1) throw new DOMException("full", "QuotaExceededError");
    original.call(this, key, value);
  });
  addToHistory(item("new"));
  expect(loadHistory().map((i) => i.id)).toEqual(["new"]);
});

it("clears all finds", () => {
  addToHistory(item("a"));
  clearHistory();
  expect(loadHistory()).toEqual([]);
});
