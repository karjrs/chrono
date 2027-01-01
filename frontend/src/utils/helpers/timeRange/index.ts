import { DAY, GRIP_REACH, LAP, STEP } from "./consts";
import type { TimeGrab, TimeValue } from "./types";

const snap = (value: number) => Math.round(value / STEP) * STEP;
const wrap = (value: number) => ((value % DAY) + DAY) % DAY;

// Equal hours are a whole day.
export const rangeLength = ({ from, to }: TimeValue) =>
  (to - from + DAY) % DAY || DAY;

export const lengthOf = (value: TimeValue, one: boolean) =>
  one ? value.to : rangeLength(value);

// The start moves the whole range: its length stays, the end rounds to 15.
export const moveStart = (value: TimeValue, from: number): TimeValue => ({
  from: wrap(from),
  to: wrap(snap(from + rangeLength(value))),
});

// One value stays within 0–24 h.
export const clampLength = (to: number): TimeValue => ({
  from: 0,
  to: Math.max(0, Math.min(DAY, to)),
});

// A touch at dial minute `at` (0–720): catches the nearer grip, or sets the
// length (one value), or a new start with the same length (two).
export const grabAt = (
  value: TimeValue,
  at: number,
  one: boolean,
): { grab: TimeGrab; next: TimeValue } => {
  const len = lengthOf(value, one);
  const gap = (minute: number) => {
    const away = Math.abs(at - (minute % LAP));
    return Math.min(away, LAP - away);
  };
  const toFrom = one ? LAP : gap(value.from);
  const toTo = gap(value.to);
  const base = { last: at, sum: 0, len };
  if (Math.min(toFrom, toTo) < GRIP_REACH) {
    const what = toFrom < toTo ? "from" : "to";
    return { grab: { ...value, ...base, what }, next: value };
  }
  if (one) {
    const next = clampLength(snap(at) + (len >= LAP ? LAP : 0));
    return { grab: { ...next, ...base, what: "to" }, next };
  }
  const from = snap(at) % LAP;
  const next = { from, to: wrap(snap(from + len)) };
  return { grab: { ...next, ...base, what: "new" }, next };
};

// A move to dial minute `at`. The turn adds up from the touch, so past a full
// lap the time runs on (11:30 to 12:30). Null: nothing to change yet.
export const grabMove = (
  grab: TimeGrab,
  at: number,
  one: boolean,
): TimeValue | null => {
  grab.sum += ((at - grab.last + LAP * 1.5) % LAP) - LAP / 2;
  grab.last = at;
  const bound = (len: number) => Math.max(STEP, Math.min(DAY, len));
  if (one) return clampLength(snap(grab.to + grab.sum));
  if (grab.what === "from") {
    const from = snap(grab.from + grab.sum);
    return { from: wrap(from), to: wrap(snap(from + grab.len)) };
  }
  if (grab.what === "to")
    return {
      from: grab.from,
      to: wrap(
        grab.from + bound(snap(grab.to + grab.sum) - grab.to + grab.len),
      ),
    };
  if (!grab.drawn && Math.abs(grab.sum) < STEP / 2) return null;
  grab.drawn = true;
  return { from: grab.from, to: wrap(grab.from + bound(snap(grab.sum))) };
};

// The number at dial place i (0 at the zero's place). Under 12 hours a plain
// clock; from 12 hours the real hour: one value its second lap, two the hour
// the range last passed there. A held start shows its own half of the day.
export const dialDigit = (
  i: number,
  value: TimeValue,
  one: boolean,
  held = false,
) => {
  const len = lengthOf(value, one);
  const top = (minutes: number) =>
    minutes === 0 ? 0 : minutes <= LAP ? 12 : 24;
  if (one) return i === 0 ? top(len) : len < LAP ? i : i + 12;
  if (len < LAP) {
    if (!held) return i || 12;
    return i === 0 ? top(value.from) : i + (value.from < LAP ? 0 : 12);
  }
  const way = (hour: number) => (hour * 60 - value.from + DAY) % DAY;
  const a = way(i) <= len ? way(i) : -1;
  const b = way(i + 12) <= len ? way(i + 12) : -1;
  return a > b ? i || 24 : i + 12;
};
