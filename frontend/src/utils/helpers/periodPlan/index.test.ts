import type { Plan } from "@services/plans/types";
import { describe, expect, it } from "vitest";
import { pastDays, periodPlan, plannedOn, planOn, weekdayOf } from ".";

const workdays = [1, 2, 3, 4, 5];
const plans: Plan[] = [
  { category: "work", from: "2000-01-01", minutes: 480, days: workdays },
  // From Wednesday 30 December on: 6 h, Monday to Saturday.
  {
    category: "work",
    from: "2026-12-30",
    minutes: 360,
    days: [...workdays, 6],
  },
  { category: "sport", from: "2026-12-01", minutes: 60, days: [7] },
];

describe("periodPlan", () => {
  it("numbers the days from Monday", () => {
    expect(weekdayOf("2026-12-28")).toBe(1);
    expect(weekdayOf("2027-01-03")).toBe(7);
  });

  it("uses the template in force that day, the first one before it", () => {
    expect(planOn(plans, "work", "2026-12-29")?.minutes).toBe(480);
    expect(planOn(plans, "work", "2026-12-30")?.minutes).toBe(360);
    expect(planOn(plans, "sport", "2026-11-01")?.minutes).toBe(60);
    expect(planOn(plans, "sleep", "2026-12-30")).toBeUndefined();
  });

  it("plans nothing on a day outside the template", () => {
    expect(plannedOn(plans, "work", "2027-01-02")).toBe(360);
    expect(plannedOn(plans, "work", "2027-01-03")).toBe(0);
    expect(plannedOn(plans, "work", "2026-12-26")).toBe(0);
  });

  it("sums a period day by day, so a change leaves past days as they were", () => {
    // Week of 28 December: Mon, Tue 8 h; Wed–Sat 6 h.
    expect(periodPlan(plans, "work", "2026-12-28", 7)).toBe(2 * 480 + 4 * 360);
    expect(periodPlan(plans, "sport", "2026-12-28", 7)).toBe(60);
  });

  it("measures the last 7 days against each day's plan", () => {
    const totals = new Map([
      ["2027-01-03", new Map([["sport", 45]])],
      ["2027-01-01", new Map([["sport", 120]])],
      ["2026-12-30", new Map([["work", 180]])],
    ]);
    const sport = pastDays(totals, plans, "sport", "2027-01-03");
    expect(sport.map((day) => day.date)).toEqual([
      "2026-12-28",
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
      "2027-01-02",
      "2027-01-03",
    ]);
    // Friday has no plan: the usual 1 h is the scale.
    expect(sport.map((day) => day.part)).toEqual([0, 0, 0, 0, 1, 0, 0.75]);
    expect(pastDays(totals, plans, "work", "2027-01-03")[2].part).toBe(0.5);
  });
});
