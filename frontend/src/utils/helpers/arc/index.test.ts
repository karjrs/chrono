import { describe, expect, it } from "vitest";
import { arcPath, arcPoint, stackArcs } from ".";
import { NONE } from "./consts";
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
});
