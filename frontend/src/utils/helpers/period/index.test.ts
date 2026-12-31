import { describe, expect, it } from "vitest";
import { getPeriod, periodOffset, shiftPeriod } from ".";

// Wednesday 2026-04-15.
const wednesday = new Date(2026, 3, 15, 23, 30);

describe("getPeriod", () => {
  it("finds the day, month and year of a date", () => {
    expect(getPeriod("day", wednesday)).toEqual({
      from: "2026-04-15",
      to: "2026-04-15",
      days: 1,
    });
    expect(getPeriod("month", wednesday)).toEqual({
      from: "2026-04-01",
      to: "2026-04-30",
      days: 30,
    });
    expect(getPeriod("year", wednesday)).toEqual({
      from: "2026-01-01",
      to: "2026-12-31",
      days: 365,
    });
    expect(getPeriod("month", new Date(2028, 1, 10)).days).toBe(29);
  });

  it("starts the week on Monday or Sunday", () => {
    expect(getPeriod("week", wednesday, 1)).toMatchObject({
      from: "2026-04-13",
      to: "2026-04-19",
    });
    expect(getPeriod("week", wednesday, 0)).toMatchObject({
      from: "2026-04-12",
      to: "2026-04-18",
    });
    const sunday = new Date(2026, 3, 19);
    expect(getPeriod("week", sunday, 1).from).toBe("2026-04-13");
    expect(getPeriod("week", sunday, 0).from).toBe("2026-04-19");
  });

  it("crosses month and year ends", () => {
    expect(getPeriod("week", new Date(2026, 11, 31), 1)).toEqual({
      from: "2026-12-28",
      to: "2027-01-03",
      days: 7,
    });
  });

  it("keeps whole days across DST changes", () => {
    expect(getPeriod("week", new Date(2026, 2, 29), 1)).toEqual({
      from: "2026-03-23",
      to: "2026-03-29",
      days: 7,
    });
    expect(getPeriod("month", new Date(2026, 9, 25)).days).toBe(31);
  });
});

describe("shiftPeriod and periodOffset", () => {
  it("steps whole periods back", () => {
    expect(getPeriod("week", shiftPeriod("week", wednesday, -1)).from).toBe(
      "2026-04-06",
    );
    // From March 31 one month back is February, not March 3.
    expect(
      getPeriod("month", shiftPeriod("month", new Date(2026, 2, 31), -1)).from,
    ).toBe("2026-02-01");
    expect(shiftPeriod("year", wednesday, -2)).toEqual(new Date(2024, 0, 1));
  });

  it("counts periods between two dates, across DST and years", () => {
    // Clocks went forward on 2026-03-29.
    expect(periodOffset("day", wednesday, new Date(2026, 2, 20))).toBe(-26);
    expect(periodOffset("week", wednesday, new Date(2026, 3, 13))).toBe(0);
    expect(periodOffset("week", wednesday, new Date(2026, 3, 12))).toBe(-1);
    expect(periodOffset("week", wednesday, new Date(2026, 3, 12), 0)).toBe(0);
    expect(periodOffset("month", wednesday, new Date(2025, 10, 30))).toBe(-5);
    expect(periodOffset("year", wednesday, new Date(2024, 5, 1))).toBe(-2);
  });
});
