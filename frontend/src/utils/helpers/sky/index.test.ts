import { describe, expect, it } from "vitest";
import { skyAt, skyVars } from ".";

const ALL = { hills: true, clouds: true, stars: true, glow: true };
// Sunrise 7:45, sunset 15:30.
const at = (h: number, m: number) => skyAt(h * 60 + m, 465, 930);

describe("skyAt", () => {
  it.each([
    [6, 59, ["night", "night", 0]],
    [7, 15, ["night", "dawn", 50]],
    [7, 45, ["dawn", "dawn", 0]],
    [8, 15, ["dawn", "day", 50]],
    [12, 0, ["day", "day", 0]],
    [15, 30, ["dusk", "dusk", 0]],
    [16, 15, ["night", "night", 0]],
  ])("%i:%i", (h, m, expected) => {
    expect(at(h, m)).toEqual(expected);
  });

  it("is night all day when the sun does not rise, day when it does not set", () => {
    expect(skyAt(720, 720, 720)).toEqual(["night", "night", 0]);
    expect(skyAt(0, 0, 1440)).toEqual(["day", "day", 0]);
  });
});

describe("skyVars", () => {
  it("takes today's time of day and blends between two", () => {
    const vars = skyVars(at(7, 15), ALL);
    expect(vars["--sky-top"]).toBe(
      "color-mix(in srgb, var(--sky-dawn-top) 50%, var(--sky-night-top))",
    );
    expect(skyVars(at(12, 0), ALL)["--sky-star"]).toBe("var(--sky-day-star)");
  });

  it("is calm on other days", () => {
    expect(skyVars(null, ALL)["--sky-glow"]).toBe("var(--sky-calm-glow)");
  });

  it("colours a preview by its category, with stars only today", () => {
    const today = skyVars(at(22, 0), ALL, "work");
    expect(today["--sky-top"]).toBe(
      "color-mix(in srgb, var(--sky-cat-work) var(--sky-tint-top), var(--background))",
    );
    expect(today["--sky-star-3"]).toBe("var(--sky-night-star-3)");
    expect(today["--sky-cloud"]).toContain("var(--sky-alpha-cloud)");
    const other = skyVars(null, ALL, "work");
    expect(other["--sky-star-3"]).toBe("var(--sky-calm-star-3)");
    expect(other["--sky-glow"]).toBe("var(--sky-calm-glow)");
  });

  it("hides each part that is turned off, on its own", () => {
    const vars = skyVars(at(22, 0), { ...ALL, hills: false, stars: false });
    expect(vars["--sky-hill-front"]).toBe("transparent");
    expect(vars["--sky-ridge-far"]).toBe("transparent");
    expect(vars["--sky-star-2"]).toBe("transparent");
    expect(vars["--sky-cloud"]).toBe("var(--sky-night-cloud)");
    expect(vars["--sky-top"]).toBe("var(--sky-night-top)");
  });
});
