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

  it("covers polar night and polar day", () => {
    const svalbard = { lat: 78.2, lon: 15.6 };
    const [rise, set] = getSunTimes(new Date(2026, 11, 21), svalbard);
    expect(set - rise).toBe(0);
    expect(getSunTimes(new Date(2026, 5, 21), svalbard)).toEqual([0, 1440]);
  });

  it("moves with the place: Gdańsk sets later than Warsaw in summer", () => {
    const june = new Date(2026, 5, 21);
    const gdansk = { lat: 54.35, lon: 18.65 };
    expect(getSunTimes(june, gdansk)[1]).toBeGreaterThan(getSunTimes(june)[1]);
  });
});
