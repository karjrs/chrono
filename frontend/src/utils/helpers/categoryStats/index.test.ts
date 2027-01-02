import { describe, expect, it } from "vitest";
import { getPeriod } from "../period";
import { categoryStats, statsRange } from ".";

const entry = (date: string, minutes: number, name = "Report") => ({
  date,
  category: "work" as const,
  name,
  minutes,
});

const base = {
  category: "work" as const,
  today: "2026-12-31",
  weekStart: 1,
  plans: [
    {
      category: "work" as const,
      from: "2000-01-01",
      minutes: 480,
      days: [1, 2, 3, 4, 5],
    },
  ],
};

describe("categoryStats", () => {
  it("shows the week up to a day, other categories left out", () => {
    const stats = categoryStats({
      ...base,
      scope: "day",
      period: getPeriod("day", new Date(2026, 11, 31)),
      entries: [
        entry("2026-12-31", 60),
        entry("2026-12-25", 30),
        entry("2026-12-24", 999),
        { ...entry("2026-12-31", 500), category: "sport" },
      ],
    });
    expect(stats.bars.map((bar) => bar.minutes)).toEqual([
      30, 0, 0, 0, 0, 0, 60,
    ]);
    expect(stats.bars[0].from).toBe("2026-12-25");
    expect(stats.selected).toBe(6);
    expect(stats.chartPlan).toBe(480);
  });

  it("splits a month into weeks and picks the one with today", () => {
    const stats = categoryStats({
      ...base,
      scope: "month",
      period: getPeriod("month", new Date(2026, 11, 1)),
      entries: [entry("2026-12-29", 120)],
    });
    expect(stats.bars.map((bar) => [bar.from, bar.to])).toEqual([
      ["2026-12-01", "2026-12-07"],
      ["2026-12-08", "2026-12-14"],
      ["2026-12-15", "2026-12-21"],
      ["2026-12-22", "2026-12-28"],
      ["2026-12-29", "2026-12-31"],
    ]);
    expect(stats.selected).toBe(4);
    expect(stats.chartPlan).toBe(2400);
  });

  it("shows a past year month by month in whole hours", () => {
    const stats = categoryStats({
      ...base,
      scope: "year",
      period: getPeriod("year", new Date(2025, 0, 1)),
      entries: [entry("2025-03-10", 100)],
    });
    expect(stats.bars).toHaveLength(12);
    expect(stats.bars[2].minutes).toBe(120);
    expect(stats.selected).toBe(0);
    expect(stats.chartPlan).toBe(10_380);
  });

  it("counts the 30-day means, this week and the top names", () => {
    const stats = categoryStats({
      ...base,
      scope: "week",
      period: getPeriod("week", new Date(2026, 11, 31)),
      entries: [
        entry("2026-12-31", 300),
        entry("2026-12-30", 300, "Calls"),
        entry("2026-12-29", 30, "Calls"),
        entry("2026-11-20", 300),
      ],
    });
    // 630 min over 30 days is 21, to the quarter hour 15.
    expect(stats.mean).toBe(15);
    expect(stats.meanDays).toBe(30);
    expect(stats.meanBefore).toBeUndefined();
    expect(stats.week).toBe(630);
    expect(stats.weekPlan).toBe(2400);
    expect(stats.thisWeek).toBe(true);
    expect(stats.top).toEqual([
      ["Calls", 330],
      ["Report", 300],
    ]);
  });

  it("divides the mean by the days since the first entry in the app", () => {
    const stats = categoryStats({
      ...base,
      scope: "day",
      period: getPeriod("day", new Date(2026, 11, 31)),
      entries: [
        entry("2026-12-31", 300),
        { ...entry("2026-12-29", 60), category: "sport" },
      ],
    });
    expect(stats.meanDays).toBe(3);
    expect(stats.mean).toBe(105);
  });

  it("compares with the 30 days before only after 60 days", () => {
    const stats = categoryStats({
      ...base,
      scope: "day",
      period: getPeriod("day", new Date(2026, 11, 31)),
      entries: [entry("2026-12-31", 300), entry("2026-11-02", 600)],
    });
    expect(stats.meanBefore).toBe(15);
  });

  it("shows the week of the viewed day, not this week", () => {
    const stats = categoryStats({
      ...base,
      scope: "day",
      period: getPeriod("day", new Date(2026, 11, 9)),
      entries: [entry("2026-12-08", 60), entry("2026-12-31", 300)],
    });
    expect(stats.week).toBe(60);
    expect(stats.weekFrom).toBe("2026-12-07");
    expect(stats.thisWeek).toBe(false);
  });
});

describe("statsRange", () => {
  it("reaches back 60 days and over this week", () => {
    const period = getPeriod("day", new Date(2026, 11, 31));
    expect(statsRange("day", period, "2026-12-31", 1)).toEqual({
      from: "2026-11-02",
      to: "2027-01-03",
    });
  });
});
