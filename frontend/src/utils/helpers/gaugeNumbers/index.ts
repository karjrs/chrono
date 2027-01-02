import type { NumberId, Settings } from "@services/settings/types";
import { down15 } from "../round15";
import type { GaugeNumber, GaugeNumbers, GaugeNumbersInput } from "./types";

// Sleep cannot be caught up on today, so it is never "left to do".
const SLEEP = "sleep";
const NOON = 720;

// The numbers under the overview clock. In the running period they say what
// is left, in a past one they sum it up; null where there is nothing to say.
export const gaugeNumbers = ({
  categories,
  planned,
  done,
  live,
  day,
  now,
  bed,
  after,
  usual,
}: GaugeNumbersInput): GaugeNumbers => {
  const goals = categories.filter((id) => planned[id] > 0);
  const awake = goals.filter((id) => id !== SLEEP);
  const left = (id: string) => Math.max(0, planned[id] - (done[id] ?? 0));
  const rest = awake.reduce((sum, id) => sum + left(id), 0);
  const plan = awake.reduce((sum, id) => sum + planned[id], 0);
  // A bedtime before noon belongs to the same evening.
  const from = bed ? (bed.from < NOON ? bed.from + 1440 : bed.from) : 1440;
  const asleep =
    !!bed &&
    (now >= from ||
      (bed.to < NOON && now < bed.to && (bed.from >= NOON || now >= bed.from)));
  const till = asleep ? 0 : from - now;
  const extra = Object.keys(done).reduce(
    (sum, id) => sum + Math.max(0, done[id] - (planned[id] ?? 0)),
    0,
  );
  const extraNumber: GaugeNumber = { kind: "extra", minutes: extra };

  const end = (): GaugeNumber => {
    if (!live) return extraNumber;
    if (day) {
      if (bed && till < 15) return { kind: "bedtime" };
      return { kind: bed ? "toBed" : "toMidnight", minutes: down15(till) };
    }
    return after
      ? { kind: "daysLeft", days: after }
      : { kind: "toEnd", minutes: down15(1440 - now) };
  };
  const spare = (): GaugeNumber | null => {
    if (!live) return null;
    const night = bed ? from - bed.to : 1440;
    const free = (till < 15 ? 0 : down15(till)) + after * night - rest;
    return free > 0 ? { kind: "spare", minutes: free } : null;
  };
  const near = (): GaugeNumber | null => {
    if (!live) return null;
    const [closest] = awake
      .filter((id) => left(id) > 0)
      .sort((a, b) => left(a) - left(b));
    return closest
      ? { kind: "near", category: closest, minutes: left(closest) }
      : null;
  };

  return {
    plan: !plan
      ? null
      : !rest
        ? { kind: "ready" }
        : live
          ? { kind: "left", minutes: rest }
          : {
              kind: "percent",
              percent: Math.round(((plan - rest) / plan) * 100),
            },
    goals: goals.length
      ? {
          kind: "goals",
          done: goals.filter((id) => !left(id)).length,
          of: goals.length,
        }
      : null,
    end: end(),
    spare: spare(),
    near: near(),
    extra: extraNumber,
    usual: usual ? { kind: day ? "usual" : "perDay", minutes: usual } : null,
    none: null,
  };
};

// A number already in another place swaps with the one being changed;
// "none" may fill several.
export const pickSlot = (
  slots: Settings["numbers"]["slots"],
  at: number,
  id: NumberId,
): Settings["numbers"]["slots"] => {
  const next = [...slots] as Settings["numbers"]["slots"];
  const was = next.indexOf(id);
  if (id !== "none" && was >= 0) next[was] = next[at];
  next[at] = id;
  return next;
};
