import { describe, expect, it } from "vitest";
import { arcHit, arcPath, arcPoint, arcSpot, skyArcs, stackArcs } from ".";
import { NONE, SKY } from "./consts";
import type { ArcGeometry } from "./types";

// A half circle from 9 o'clock over the top to 3 o'clock.
const half: ArcGeometry = { cx: 0, cy: 0, r: 10, start: 180, sweep: 180 };

describe("arc", () => {
  it("places points along the arc", () => {
    expect(arcPoint(half, 0)).toBe("-10.00 0.00");
    expect(arcPoint(half, 0.5)).toBe("-0.00 -10.00");
    expect(arcPoint(half, 1)).toBe("10.00 -0.00");
  });

  it("stops at the end instead of overflowing", () => {
    expect(arcPath(half, 2)).toBe(arcPath(half, 1));
  });

  it("sets the large-arc flag past 180°", () => {
    const wide: ArcGeometry = { ...half, sweep: 324 };
    expect(arcPath(wide, 0.5)).toContain(" 0 0 1 ");
    expect(arcPath(wide, 0.6)).toContain(" 0 1 1 ");
  });

  it("stacks values end to end and skips zeros", () => {
    const [first, empty, last] = stackArcs(half, [6, 0, 6], 24);
    expect(first).toBe(arcPath(half, 0.25, 0));
    expect(empty).toBe(NONE);
    expect(last).toBe(arcPath(half, 0.5, 0.25));
  });

  it("splits the day band at sunrise and sunset, with gaps", () => {
    const { nightBefore, day, nightAfter } = skyArcs([360, 1080]);
    const ends = (path: string) => path.match(/^M(\S+ \S+) .* (\S+ \S+)$/);
    expect(ends(nightBefore)?.[1]).toBe(arcPoint(SKY, 0));
    expect(ends(nightBefore)?.[2]).toBe(arcPoint(SKY, 0.25 - 0.004));
    expect(ends(day)?.[1]).toBe(arcPoint(SKY, 0.25 + 0.013));
    expect(ends(day)?.[2]).toBe(arcPoint(SKY, 0.75 - 0.013));
    expect(ends(nightAfter)?.[2]).toBe(arcPoint(SKY, 1));
  });

  it("draws polar night as all night and polar day as all day", () => {
    expect(skyArcs([720, 720])).toEqual({
      nightBefore: arcPath(SKY, 1),
      day: NONE,
      nightAfter: NONE,
    });
    expect(skyArcs([0, 1440]).day).toBe(arcPath(SKY, 1));
  });

  it("finds the finger on the clock at any size", () => {
    const box = { left: 0, top: 0, width: 700 } as DOMRect;
    // The top of the clock is the middle of the arc.
    const top = arcSpot(box, 350, 240 - 212);
    expect(top.f).toBeCloseTo(0.5);
    expect(top.r).toBeCloseTo(106);
  });

  it("hits the arc under the finger, small ones from 14°", () => {
    const parts = [0.5, 0.01, 0.2];
    expect(arcHit(parts, 0.2)).toBe(0);
    expect(arcHit(parts, 0.6)).toBe(2);
    // 0.52 is past the tiny arc's own end but inside its 14°.
    expect(arcHit(parts, 0.52)).toBe(1);
    expect(arcHit(parts, 0.9)).toBeNull();
    expect(arcHit([0, 0], 0.5)).toBeNull();
  });
});
