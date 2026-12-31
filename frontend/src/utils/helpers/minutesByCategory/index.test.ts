import { describe, expect, it } from "vitest";
import { minutesByCategory } from ".";

describe("minutesByCategory", () => {
  it("sums each category in the fixed order", () => {
    const entries = [
      { category: "work", minutes: 220 },
      { category: "sleep", minutes: 450 },
      { category: "work", minutes: 120 },
      { category: "chores", minutes: 60 },
    ] as const;
    const minutes = minutesByCategory([...entries]);
    expect(minutes).toEqual([450, 340, 0, 0, 0, 60]);
    expect(minutes.reduce((a, b) => a + b)).toBe(850);
  });

  it("is all zeros for an empty day", () => {
    expect(minutesByCategory([])).toEqual([0, 0, 0, 0, 0, 0]);
  });
});
