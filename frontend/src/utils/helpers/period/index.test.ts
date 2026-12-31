import { describe, expect, it } from "vitest";
import { getPeriod } from ".";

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
