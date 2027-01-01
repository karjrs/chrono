import type { Saved } from "@services/saved/types";
import { describe, expect, it } from "vitest";
import { nextFill } from ".";

const night = {
  id: "n",
  category: "sleep",
  name: "Night",
  minutes: 480,
  from: 1380,
  to: 420,
  position: 0,
  auto: {
    days: [1, 2, 3, 4, 5, 6, 7],
    since: "2027-01-01",
    doneTo: "2027-01-01",
  },
  createdAt: "",
} as Saved;

describe("nextFill", () => {
  it("waits for the end of a from–to routine later today", () => {
    expect(nextFill(new Date(2027, 0, 2, 6, 55), [night])).toBe(5 * 60_000);
  });

  it("waits for midnight once the ends have passed or nothing is automatic", () => {
    expect(nextFill(new Date(2027, 0, 2, 23, 30, 30), [night])).toBe(
      29 * 60_000 + 30_000,
    );
    expect(
      nextFill(new Date(2027, 0, 2, 6, 0), [{ ...night, auto: null }]),
    ).toBe(18 * 60 * 60_000);
  });
});
