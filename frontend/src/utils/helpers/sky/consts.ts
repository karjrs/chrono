import type { SkyNow } from "./types";

export const SKY_PARTS = [
  "top",
  "mid",
  "low",
  "ridge-far",
  "ridge-near",
  "hill-back",
  "hill-front",
  "cloud",
  "star",
  "star-2",
  "star-3",
  "track",
  "glow",
] as const;

// Other days and longer ranges: no time of day.
export const CALM: SkyNow = ["calm", "calm", 0];

// Dawn and dusk last from 45 minutes before the sun to 45 after; the middle
// 30 minutes have the full colour, the rest blends.
export const TWILIGHT = 45;
export const FULL = 15;

// Every part of the landscape on, as on the start.
export const ALL_SHOWN = { hills: true, clouds: true, stars: true, glow: true };
