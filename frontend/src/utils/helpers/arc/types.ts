// A circle arc in SVG units: centre, radius, start angle and sweep in degrees
// (0° = 3 o'clock, clockwise).
export type ArcGeometry = {
  cx: number;
  cy: number;
  r: number;
  start: number;
  sweep: number;
};
