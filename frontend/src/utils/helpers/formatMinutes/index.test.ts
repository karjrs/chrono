import { describe, expect, it } from "vitest";
import { formatMinutes } from ".";

describe("formatMinutes", () => {
  it.each([
    [0, "0 min"],
    [45, "45 min"],
    [60, "1 h"],
    [70, "1 h 10 min"],
    [480, "8 h"],
    [1440, "24 h"],
  ])("%i → %s", (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected);
  });
});
