import { describe, expect, it } from "vitest";
import { minutesByCategory } from ".";

const IDS = ["sleep", "work", "growth", "sport", "recovery", "chores"];

describe("minutesByCategory", () => {
  it("sums each category in the given order", () => {
    const entries = [
      { category: "work", minutes: 220 },
      { category: "sleep", minutes: 450 },
      { category: "work", minutes: 120 },
      { category: "chores", minutes: 60 },
    ] as const;
    const minutes = minutesByCategory([...entries], IDS);
    expect(minutes).toEqual([450, 340, 0, 0, 0, 60]);
    expect(minutes.reduce((a, b) => a + b)).toBe(850);
  });

  it("is all zeros for an empty day", () => {
    expect(minutesByCategory([], IDS)).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
