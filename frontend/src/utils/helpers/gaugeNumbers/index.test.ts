import { describe, expect, it } from "vitest";
import { gaugeNumbers, pickSlot } from ".";
import type { GaugeNumbersInput } from "./types";

// A Saturday: sleep 8 h, sport 1 h, recovery and chores 1 h 30 min.
const saturday: GaugeNumbersInput = {
  categories: ["sleep", "work", "sport", "recovery", "chores"],
  planned: { sleep: 480, work: 0, sport: 60, recovery: 90, chores: 90 },
  done: { sleep: 0, work: 0, sport: 30, recovery: 60, chores: 60 },
  live: true,
  day: true,
  now: 15 * 60 + 35,
  bed: { from: 23 * 60, to: 7 * 60 },
  after: 0,
  usual: 0,
};

describe("gaugeNumbers", () => {
  it("counts what is left at 15:35 with a sleep routine at 23:00", () => {
    const numbers = gaugeNumbers(saturday);
    expect(numbers.plan).toEqual({ kind: "left", minutes: 90 });
    expect(numbers.goals).toEqual({ kind: "goals", done: 0, of: 4 });
    expect(numbers.end).toEqual({ kind: "toBed", minutes: 435 });
    expect(numbers.spare).toEqual({ kind: "spare", minutes: 345 });
    expect(numbers.near).toEqual({
      kind: "near",
      category: "sport",
      minutes: 30,
    });
  });

  it("rounds the time to bed down by 15 minutes", () => {
    expect(gaugeNumbers({ ...saturday, now: 15 * 60 + 50 }).end).toEqual({
      kind: "toBed",
      minutes: 420,
    });
  });

  it("says bedtime just before and during the sleep", () => {
    for (const now of [22 * 60 + 50, 23 * 60 + 10, 3 * 60])
      expect(gaugeNumbers({ ...saturday, now }).end).toEqual({
        kind: "bedtime",
      });
  });

  it("counts to midnight without a sleep routine", () => {
    expect(gaugeNumbers({ ...saturday, bed: undefined }).end).toEqual({
      kind: "toMidnight",
      minutes: 495,
    });
  });

  it("has the plan done when everything but sleep is ready", () => {
    const numbers = gaugeNumbers({
      ...saturday,
      done: { ...saturday.done, sport: 60, recovery: 90, chores: 100 },
    });
    expect(numbers.plan).toEqual({ kind: "ready" });
    expect(numbers.near).toBeNull();
    expect(numbers.extra).toEqual({ kind: "extra", minutes: 10 });
  });

  it("sums up a past day: percent of the plan, goals and the extra", () => {
    const numbers = gaugeNumbers({
      ...saturday,
      live: false,
      done: { ...saturday.done, work: 120 },
    });
    expect(numbers.plan).toEqual({ kind: "percent", percent: 63 });
    expect(numbers.end).toEqual({ kind: "extra", minutes: 120 });
    expect(numbers.spare).toBeNull();
    expect(numbers.near).toBeNull();
  });

  it("counts the days left in a longer period, then the hours on its last day", () => {
    const week = { ...saturday, day: false };
    expect(gaugeNumbers({ ...week, after: 1 }).end).toEqual({
      kind: "daysLeft",
      days: 1,
    });
    expect(gaugeNumbers(week).end).toEqual({ kind: "toEnd", minutes: 495 });
  });

  it("shows no plan or goals without a plan", () => {
    const numbers = gaugeNumbers({
      ...saturday,
      planned: {},
    });
    expect(numbers.plan).toBeNull();
    expect(numbers.goals).toBeNull();
  });
});

describe("pickSlot", () => {
  it("swaps a number that stands elsewhere, keeps several nothings", () => {
    expect(pickSlot(["plan", "goals", "end"], 0, "end")).toEqual([
      "end",
      "goals",
      "plan",
    ]);
    expect(pickSlot(["none", "goals", "none"], 1, "none")).toEqual([
      "none",
      "none",
      "none",
    ]);
    expect(pickSlot(["plan", "goals", "end"], 2, "usual")).toEqual([
      "plan",
      "goals",
      "usual",
    ]);
  });
});
