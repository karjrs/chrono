import { describe, expect, it } from "vitest";
import { aloud, formatMinutes } from ".";

// A hard space before each unit; parts are split by a plain one.
const hard = (text: string) => text.replace(/ (h|min)\b/g, "\u00a0$1");

describe("formatMinutes", () => {
  it.each([
    [0, "0m"],
    [45, "45m"],
    [60, "1h"],
    [90, "1h 30m"],
    [480, "8h"],
    [1440, "24h"],
  ])("short: %i → %s", (minutes, expected) => {
    expect(formatMinutes(minutes)).toBe(expected);
  });

  it.each([
    [45, "45 min"],
    [90, "1 h 30 min"],
    [480, "8 h"],
  ])("full: %i → %s, with a hard space before the unit", (minutes, text) => {
    expect(formatMinutes(minutes, "full")).toBe(hard(text));
  });

  it.each([
    [90, "1,5 h"],
    [45, "0,75 h"],
    [480, "8 h"],
    [50, "0,83 h"],
  ])("decimal: %i → %s", (minutes, text) => {
    expect(formatMinutes(minutes, "decimal")).toBe(hard(text));
  });

  it("keeps two-digit minutes and two decimals while a value glides", () => {
    expect(formatMinutes(420, "short", true)).toBe("7h 00m");
    expect(formatMinutes(425, "full", true)).toBe(hard("7 h 05 min"));
    expect(formatMinutes(45, "short", true)).toBe("45m");
    expect(formatMinutes(480, "decimal", true)).toBe(hard("8,00 h"));
  });

  it("takes the decimal mark of the language", () => {
    expect(formatMinutes(90, "decimal", false, ".")).toBe(hard("1.5 h"));
  });
});

describe("aloud", () => {
  it("reads short units in full and leaves the rest", () => {
    expect(aloud("Sport, 45m of 1h 30m. 23:00–7:00")).toBe(
      "Sport, 45 min of 1 h 30 min. 23:00–7:00",
    );
    expect(aloud(hard("1,5 h"))).toBe("1,5 h");
  });
});
