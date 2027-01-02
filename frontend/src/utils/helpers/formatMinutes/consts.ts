import type { Settings } from "@services/settings/types";

// Hour and minute units; a full and a decimal unit stand after a hard space.
export const UNITS: Record<Settings["timeFormat"], [string, string]> = {
  short: ["h", "m"],
  full: ["\u00a0h", "\u00a0min"],
  decimal: ["\u00a0h", ""],
};
