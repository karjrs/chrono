import { describe, expect, it } from "vitest";
import { down15, round15 } from ".";

describe("round15", () => {
  it.each([
    [0, 0],
    [7, 0],
    [8, 15],
    [100, 105],
    [412, 405],
  ])("%i → %i", (minutes, expected) => {
    expect(round15(minutes)).toBe(expected);
  });
});

describe("down15", () => {
  it.each([
    [44, 30],
    [435, 435],
    [449, 435],
    [5, 15],
  ])("%i → %i", (minutes, expected) => {
    expect(down15(minutes)).toBe(expected);
  });
});
