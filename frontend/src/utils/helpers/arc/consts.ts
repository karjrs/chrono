import type { ArcGeometry } from "./types";

export const BIG: ArcGeometry = {
  cx: 175,
  cy: 120,
  r: 106,
  start: 108,
  sweep: 324,
};
export const SKY: ArcGeometry = {
  cx: 175,
  cy: 120,
  r: 91,
  start: 108,
  sweep: 324,
};
export const SMALL: ArcGeometry = {
  cx: 52,
  cy: 50,
  r: 46,
  start: 114,
  sweep: 312,
};

// The ring the overview clock leaves around the back arrow.
export const RING: ArcGeometry = {
  cx: 22,
  cy: 22,
  r: 19,
  start: 108,
  sweep: 324,
};

export const NONE = "M-99 -99";
