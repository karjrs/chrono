import { describe, expect, it } from "vitest";
import { getPeriodPlan } from ".";

// Work: 8 h a day, 5 days a week.
const work = { plan: 480, daysPerWeek: 5 };

describe("getPeriodPlan", () => {
  it("is the daily plan for a day, whatever the days per week", () => {
    expect(getPeriodPlan({ ...work, scope: "day", days: 1 })).toBe(480);
  });

  it("multiplies by the days per week for a week", () => {
    expect(getPeriodPlan({ ...work, scope: "week", days: 7 })).toBe(2400);
  });

  it("spreads the week over a month or year, in whole hours", () => {
    // 480 × 5 / 7 × 30 = 10 285.7 min → 171 h
    expect(getPeriodPlan({ ...work, scope: "month", days: 30 })).toBe(171 * 60);
    // 90 × 5 / 7 × 365 = 23 464.3 min → 391 h
    expect(
      getPeriodPlan({ plan: 90, daysPerWeek: 5, scope: "year", days: 365 }),
    ).toBe(391 * 60);
  });
});
