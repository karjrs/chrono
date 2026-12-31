import { describe, expect, it } from "vitest";
import { formatDuration } from ".";

describe("formatDuration", () => {
  it.each([
    [0, "0:00"],
    [65_000, "1:05"],
    [3_725_000, "1:02:05"],
    [59_999, "0:59"],
  ])("%i ms → %s", (ms, expected) => {
    expect(formatDuration(ms)).toBe(expected);
  });
});
