import type { Entry } from "@services/entries/types";
import { describe, expect, it } from "vitest";
import { dayTotals, monthGrid, totalsOf, yearLevels, yearPage } from ".";

const entry = (fields: Partial<Entry>) =>
  ({ category: "sleep", minutes: 60, date: "2026-03-05", ...fields }) as Entry;

describe("calendar", () => {
  it("lays a month out in six weeks from the first weekday", () => {
    // 1 March 2026 is a Sunday.
    const monday = monthGrid("2026-03-01", 1);
    expect(monday).toHaveLength(42);
    expect(monday[0]).toBe("2026-02-23");
    expect(monday[6]).toBe("2026-03-01");
    expect(monthGrid("2026-03-01", 0)[0]).toBe("2026-03-01");
  });

  it("pages years by twelve, ending on this year", () => {
    expect(yearPage(2027, 2027)).toBe(2016);
    expect(yearPage(2016, 2027)).toBe(2016);
    expect(yearPage(2015, 2027)).toBe(2004);
  });

  it("splits a night at midnight unless counted whole", () => {
    const night = entry({ from: 23 * 60, to: 7 * 60, minutes: 480 });
    const split = dayTotals([night]);
    expect(split.get("2026-03-05")?.get("sleep")).toBe(420);
    expect(split.get("2026-03-04")?.get("sleep")).toBe(60);
    expect(dayTotals([night], true).get("2026-03-05")?.get("sleep")).toBe(480);
  });

  it("sums a month or a year", () => {
    const totals = dayTotals([
      entry({}),
      entry({ date: "2026-03-20", category: "work" }),
      entry({ date: "2026-04-01" }),
    ]);
    expect([...totalsOf(totals, "2026-03")]).toEqual([
      ["sleep", 60],
      ["work", 60],
    ]);
    expect(totalsOf(totals, "2026").get("sleep")).toBe(120);
  });

  it("levels every day of a year against its plan", () => {
    const plans = [
      {
        category: "sport",
        from: "2000-01-01",
        minutes: 60,
        days: [1, 2, 3, 4, 5],
      },
    ];
    const totals = new Map([
      // Monday: under half, half, the plan.
      ["2028-01-03", new Map([["sport", 20]])],
      ["2028-01-04", new Map([["sport", 30]])],
      ["2028-01-05", new Map([["sport", 90]])],
      // Saturday, no plan: the usual hour.
      ["2028-01-08", new Map([["sport", 60]])],
      ["2028-02-29", new Map([["sport", 60]])],
    ]);
    const levels = yearLevels(totals, plans, "sport", 2028, "2028-03-01");
    expect(levels).toHaveLength(366);
    expect(levels.slice(2, 8)).toEqual([1, 2, 3, 0, 0, 3]);
    expect(levels[59]).toBe(3);
    expect(levels[60]).toBe(0);
    expect(levels[61]).toBe(-1);
    expect(yearLevels(totals, plans, "sport", 2027, "2028-03-01")).toHaveLength(
      365,
    );
  });
});
