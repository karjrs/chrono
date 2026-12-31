import type { Settings } from "@services/settings/types";
import { describe, expect, it } from "vitest";
import { mergeSettings } from ".";

const settings: Settings = {
  order: ["sleep", "work", "growth", "sport", "recovery", "chores"],
  planMinutes: {
    sleep: 480,
    work: 480,
    growth: 90,
    sport: 60,
    recovery: 90,
    chores: 90,
  },
  daysPerWeek: {
    sleep: 7,
    work: 5,
    growth: 5,
    sport: 4,
    recovery: 7,
    chores: 7,
  },
  weekStart: 1,
  hidden: [],
  startDone: true,
};

describe("mergeSettings", () => {
  it("changes one category and keeps the others", () => {
    const merged = mergeSettings(settings, { planMinutes: { sport: 75 } });
    expect(merged.planMinutes).toEqual({ ...settings.planMinutes, sport: 75 });
    expect(merged.daysPerWeek).toEqual(settings.daysPerWeek);
  });

  it("replaces the order and week start whole", () => {
    const order = [...settings.order].reverse();
    expect(mergeSettings(settings, { order, weekStart: 0 })).toMatchObject({
      order,
      weekStart: 0,
    });
  });
});
