import { BIG, NONE, SKY } from "./consts";
import type { ArcGeometry } from "./types";

export const arcPoint = (g: ArcGeometry, fraction: number) => {
  const angle = ((g.start + g.sweep * fraction) * Math.PI) / 180;
  return `${(g.cx + g.r * Math.cos(angle)).toFixed(2)} ${(g.cy + g.r * Math.sin(angle)).toFixed(2)}`;
};

// Past 1 it stops at the end; a tiny minimum keeps it visible.
export const arcPath = (g: ArcGeometry, to: number, from = 0) => {
  const a = Math.min(0.9995, from);
  const b = Math.max(a + 0.0005, Math.min(1, to));
  const large = (b - a) * g.sweep > 180 ? 1 : 0;
  return `M${arcPoint(g, a)} A${g.r} ${g.r} 0 ${large} 1 ${arcPoint(g, b)}`;
};

// Each later arc is drawn under the earlier one's start, so joins stay smooth.
export const stackArcs = (g: ArcGeometry, values: number[], cap: number) => {
  let sum = 0;
  return values.map((value) => {
    const from = sum / cap;
    sum += value;
    return value ? arcPath(g, sum / cap, from) : NONE;
  });
};

export const skyArcs = ([rise, set]: readonly [number, number]) =>
  set <= rise
    ? { nightBefore: arcPath(SKY, 1), day: NONE, nightAfter: NONE }
    : rise <= 0 && set >= 1440
      ? { nightBefore: NONE, day: arcPath(SKY, 1), nightAfter: NONE }
      : {
          nightBefore: arcPath(SKY, rise / 1440 - 0.004),
          day: arcPath(SKY, set / 1440 - 0.013, rise / 1440 + 0.013),
          nightAfter: arcPath(SKY, 1, set / 1440 + 0.004),
        };

// Where a finger is on the big clock: the fraction along its arc and the
// distance from its centre, in the clock's own units.
export const arcSpot = (box: DOMRect, x: number, y: number) => {
  const zoom = box.width / 350 || 1;
  const dx = (x - box.left) / zoom - BIG.cx;
  const dy = (y - box.top) / zoom - BIG.cy;
  const angle = (Math.atan2(dy, dx) * 180) / Math.PI;
  return {
    f: ((angle - BIG.start + 720) % 360) / BIG.sweep,
    r: Math.hypot(dx, dy),
  };
};

// Small arcs catch from at least 14°; the nearest one wins.
export const arcHit = (parts: number[], f: number) => {
  const min = 7 / BIG.sweep;
  let from = 0;
  let best: number | null = null;
  let near = Number.POSITIVE_INFINITY;
  parts.forEach((value, i) => {
    if (value > 0.0001) {
      const half = value / 2;
      const far = Math.abs(f - from - half) / Math.max(half, min);
      if (far < near) {
        near = far;
        best = i;
      }
    }
    from += value;
  });
  return near <= 1 ? best : null;
};
