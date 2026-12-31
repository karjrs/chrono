import { describe, expect, it } from "vitest";
import type { Entry } from "../types";
import { applyChange } from ".";

const entry = (
  id: string,
  date: string,
  createdAt = "2026-01-01T08:00:00Z",
): Entry => ({
  id,
  date,
  category: "work",
  name: "Coding",
  minutes: 60,
  note: "",
  createdAt,
  updatedAt: createdAt,
});
const day = { from: "2026-12-31", to: "2026-12-31" };
const week = { from: "2026-12-28", to: "2027-01-03" };

describe("applyChange", () => {
  it("adds a new entry only to lists covering its day", () => {
    const { createdAt, updatedAt, ...input } = entry("b", "2026-12-31");
    const change = { type: "create", entry: input } as const;
    expect(applyChange([], day, change).map((e) => e.id)).toEqual(["b"]);
    expect(
      applyChange([], { from: "2026-12-30", to: "2026-12-30" }, change),
    ).toEqual([]);
  });

  it("puts a restored entry back in its place", () => {
    const a = entry("a", "2026-12-31", "2026-12-31T08:00:00Z");
    const b = entry("b", "2026-12-31", "2026-12-31T09:00:00Z");
    const { updatedAt, ...input } = a;
    const change = { type: "create", entry: input } as const;
    expect(applyChange([b], day, change).map((e) => e.id)).toEqual(["a", "b"]);
  });

  it("moves an edited entry between days and keeps lists sorted", () => {
    const a = entry("a", "2026-12-31");
    const b = entry("b", "2026-12-29");
    const change = {
      type: "update",
      changes: { id: "a", date: "2026-12-28" },
    } as const;
    expect(applyChange([a], day, change, a)).toEqual([]);
    expect(
      applyChange([b, a], week, change, a).map((e) => [e.id, e.date]),
    ).toEqual([
      ["a", "2026-12-28"],
      ["b", "2026-12-29"],
    ]);
    // Lands in a list that did not hold it before.
    expect(
      applyChange([], { from: "2026-12-28", to: "2026-12-28" }, change, a),
    ).toHaveLength(1);
  });

  it("removes a deleted entry", () => {
    expect(
      applyChange([entry("a", "2026-12-31")], day, { type: "delete", id: "a" }),
    ).toEqual([]);
  });

  it("empties every list when all entries are deleted", () => {
    expect(
      applyChange([entry("a", "2026-12-31")], day, { type: "deleteAll" }),
    ).toEqual([]);
  });
});
