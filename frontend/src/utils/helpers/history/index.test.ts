import type { Entry } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import { describe, expect, it } from "vitest";
import { historyBase, historyOf, plainText } from ".";

let id = 0;
const entry = (fields: Partial<Entry>) =>
  ({
    id: String(++id),
    category: "sport",
    name: "Run",
    minutes: 60,
    note: "",
    date: "2026-03-05",
    createdAt: `2026-03-05T10:0${id % 10}:00Z`,
    ...fields,
  }) as Entry;
const names: Record<string, string> = {
  sport: "Sport",
  work: "Work",
  sleep: "Sleep",
};
const of = (entries: Entry[], query = "", picked: string[] = []) =>
  historyOf({
    entries,
    until: "2026-03-06",
    query,
    picked,
    nameOf: (category) => names[category],
  });

describe("history", () => {
  it("searches without case and Polish letters", () => {
    expect(plainText("Książka Łódź")).toBe("ksiazka lodz");
    const found = of(
      [entry({ name: "Książka" }), entry({ name: "Mail", category: "work" })],
      "ksiazka",
    );
    expect(found.days[0].hits.map((e) => e.name)).toEqual(["Książka"]);
    expect(of([entry({})], "spor").count).toBe(1);
  });

  it("lists days newest first, skipping empty ones", () => {
    const history = of([
      entry({ date: "2026-03-01" }),
      entry({ date: "2026-03-05" }),
    ]);
    expect(history.days.map((day) => day.date)).toEqual([
      "2026-03-05",
      "2026-03-01",
    ]);
    expect(history.first).toBe("2026-03-01");
  });

  it("shows a night on both days but counts it once", () => {
    const history = of([
      entry({
        category: "sleep",
        name: "Night",
        from: 23 * 60,
        to: 7 * 60,
        minutes: 480,
      }),
    ]);
    expect(history.days.map((day) => day.minutes)).toEqual([420, 60]);
    expect(history.count).toBe(1);
  });

  it("compares picked categories with their plan from the first entry", () => {
    const history = of(
      [entry({ date: "2026-03-05" }), entry({ date: "2026-03-06" })],
      "",
      ["sport"],
    );
    const plans: Plan[] = [
      {
        category: "sport",
        from: "2026-01-01",
        minutes: 30,
        days: [1, 2, 3, 4, 5, 6, 7],
      } as Plan,
    ];
    expect(
      historyBase({
        history,
        picked: ["sport"],
        query: "",
        plans,
        until: "2026-03-06",
      }),
    ).toMatchObject({ kind: "plan", base: 60 });
    expect(
      historyBase({
        history,
        picked: [],
        query: "run",
        plans,
        until: "2026-03-06",
      }),
    ).toMatchObject({ kind: "one", base: 120 });
  });

  it("starts a category added later on its day, or its earlier entry", () => {
    const history = of(
      [
        entry({ date: "2026-03-01", category: "work" }),
        entry({ date: "2026-03-04", category: "guitar" }),
      ],
      "",
      ["guitar"],
    );
    const plans = [
      {
        category: "guitar",
        from: "2026-01-01",
        minutes: 30,
        days: [1, 2, 3, 4, 5, 6, 7],
      },
    ] as Plan[];
    const base = (added: string) =>
      historyBase({
        history,
        picked: ["guitar"],
        query: "",
        plans,
        until: "2026-03-06",
        added: new Map([["guitar", added]]),
      }).plan;
    // Added on 5 March, but an entry from the 4th: 3 days.
    expect(base("2026-03-05")).toBe(90);
    // Added before the app's first entry: from that entry, 6 days.
    expect(base("2026-02-01")).toBe(180);
  });
});
