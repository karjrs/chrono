import type { ArcGeometry } from "./types";

// From design/DuzyZegar.dc.html and MalyZegar.dc.html.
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

// A path that draws nothing, off the canvas.
export const NONE = "M-99 -99";
