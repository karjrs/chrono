import type { Settings } from "@services/settings/types";
import { UNITS } from "./consts";

// `running`: a value gliding to a new one keeps two-digit minutes (two
// decimals), so the text does not jump.
export const formatMinutes = (
  total: number,
  format: Settings["timeFormat"] = "short",
  running = false,
  decimalMark = ",",
) => {
  const [hourUnit, minuteUnit] = UNITS[format];
  if (format === "decimal") {
    const value = running
      ? (total / 60).toFixed(2)
      : String(Math.round((total / 60) * 100) / 100);
    return value.replace(".", decimalMark) + hourUnit;
  }
  const whole = Math.round(total);
  const hours = Math.floor(whole / 60);
  const minutes = whole % 60;
  const minuteText =
    running && hours ? String(minutes).padStart(2, "0") : minutes;
  return [
    hours ? `${hours}${hourUnit}` : "",
    minutes || !hours || running ? `${minuteText}${minuteUnit}` : "",
  ]
    .filter(Boolean)
    .join(" ");
};

// A screen reader label reads the full units whatever the setting; plain
// spaces, since a hard one only keeps visible text from wrapping.
export const aloud = (text: string) =>
  text
    .replace(/(\d)h\b/g, "$1 h")
    .replace(/(\d)m\b/g, "$1 min")
    .replaceAll("\u00a0", " ");
