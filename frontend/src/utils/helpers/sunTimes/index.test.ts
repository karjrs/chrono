import { describe, expect, it } from "vitest";
import { getSunTimes } from ".";

const at = (hours: number, minutes: number) => hours * 60 + minutes;

// Published Warsaw times, within the formula's few-minute error.
describe("getSunTimes", () => {
  it.each([
    ["summer solstice, CEST", new Date(2026, 5, 21), at(4, 14), at(21, 1)],
    ["winter solstice, CET", new Date(2026, 11, 21), at(7, 43), at(15, 25)],
    ["after the March change", new Date(2026, 2, 30), at(6, 12), at(18, 58)],
  ])("%s", (_, date, rise, set) => {
    const [sunrise, sunset] = getSunTimes(date);
    expect(Math.abs(sunrise - rise)).toBeLessThan(8);
    expect(Math.abs(sunset - set)).toBeLessThan(8);
  });
});
