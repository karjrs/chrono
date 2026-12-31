import { describe, expect, it } from "vitest";
import { wholeHours } from ".";

describe("wholeHours", () => {
  it.each([
    [0, 0],
    [45, 45],
    [60, 60],
    [89, 60],
    [90, 120],
    [1992.86, 1980],
  ])("%d → %d", (minutes, expected) => {
    expect(wholeHours(minutes)).toBe(expected);
  });
});
