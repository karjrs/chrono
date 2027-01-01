import { describe, expect, it } from "vitest";
import { suggestNames } from ".";

const entry = (date: string, name: string, category = "sport") => ({
  date,
  category,
  name,
  createdAt: `${date}T10:00:00.000Z`,
});

describe("suggestNames", () => {
  it("puts the names used lately first, then the ideas, three at most", () => {
    expect(
      suggestNames(
        [
          entry("2026-12-20", "Basen"),
          entry("2026-12-30", "Joga"),
          entry("2026-12-29", "Basen"),
          entry("2026-12-31", "Raport", "work"),
        ],
        "sport",
        ["Bieganie", "Siłownia", "Rower"],
      ),
    ).toEqual(["Joga", "Basen", "Bieganie"]);
  });

  it("gives a custom category without entries nothing", () => {
    expect(suggestNames([], "custom", [])).toEqual([]);
  });
});
