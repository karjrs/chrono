import type { Settings } from "@services/settings/types";
import { CALM, FULL, SKY_PARTS, TWILIGHT } from "./consts";
import type { SkyNow, SkyPhase } from "./types";

// The sky at `now` (minutes of the day) between sunrise and sunset.
export const skyAt = (now: number, rise: number, set: number): SkyNow => {
  if (set <= rise) return ["night", "night", 0];
  if (set - rise >= 1440) return ["day", "day", 0];
  const blend = (a: SkyPhase, b: SkyPhase, from: number): SkyNow => [
    a,
    b,
    Math.round(((now - from) / (TWILIGHT - FULL)) * 100),
  ];
  const r = now - rise;
  const s = now - set;
  if (r < -TWILIGHT || s >= TWILIGHT) return ["night", "night", 0];
  if (r < -FULL) return blend("night", "dawn", rise - TWILIGHT);
  if (r < FULL) return ["dawn", "dawn", 0];
  if (r < TWILIGHT) return blend("dawn", "day", rise + FULL);
  if (s < -TWILIGHT) return ["day", "day", 0];
  if (s < -FULL) return blend("day", "dusk", set - TWILIGHT);
  if (s < FULL) return ["dusk", "dusk", 0];
  return blend("dusk", "night", set + FULL);
};

type Part = (typeof SKY_PARTS)[number];

const mix = (part: Part, [a, b, share]: SkyNow) =>
  share
    ? `color-mix(in srgb, var(--sky-${b}-${part}) ${share}%, var(--sky-${a}-${part}))`
    : `var(--sky-${a}-${part})`;

// A category preview: the whole landscape in its colour in every range; the
// stars, clouds and glow only today, as in the overview.
const tint = (part: Part, category: string, now: SkyNow | null) => {
  const own = `var(--sky-cat-${category}) var(--sky-tint-${part})`;
  if (
    part.startsWith("star") ||
    (!now && (part === "cloud" || part === "glow"))
  )
    return mix(part, now ?? CALM);
  if (part === "cloud" || part === "glow")
    return `color-mix(in srgb, color-mix(in srgb, ${own}, #ffffff) var(--sky-alpha-${part}), transparent)`;
  return `color-mix(in srgb, ${own}, var(--${part === "track" ? "card" : "background"}))`;
};

const hidden = (part: Part, shown: Settings["background"]) =>
  part === "glow"
    ? !shown.glow
    : part === "cloud"
      ? !shown.clouds
      : part.startsWith("star")
        ? !shown.stars
        : (part.startsWith("ridge") || part.startsWith("hill")) && !shown.hills;

// The landscape's colours, set on the screen that shows it. `now` is null on
// any day but today and in longer ranges.
export const skyVars = (
  now: SkyNow | null,
  shown: Settings["background"],
  category?: string,
) =>
  Object.fromEntries(
    SKY_PARTS.map((part) => [
      `--sky-${part}`,
      hidden(part, shown)
        ? "transparent"
        : category
          ? tint(part, category, now)
          : mix(part, now ?? CALM),
    ]),
  );
