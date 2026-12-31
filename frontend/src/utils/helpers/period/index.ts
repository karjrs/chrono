import { toLocalDate } from "../localDate";
import type { Period, Scope } from "./types";

// [first day, first day after], built from calendar parts so DST never shifts it.
const bounds = (scope: Scope, date: Date, weekStart: number) => {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  switch (scope) {
    case "day":
      return [new Date(y, m, d), new Date(y, m, d + 1)];
    case "week": {
      const first = d - ((date.getDay() - weekStart + 7) % 7);
      return [new Date(y, m, first), new Date(y, m, first + 7)];
    }
    case "month":
      return [new Date(y, m, 1), new Date(y, m + 1, 1)];
    case "year":
      return [new Date(y, 0, 1), new Date(y + 1, 0, 1)];
  }
};

// The day, week, month or year containing `date`; weekStart 0 = Sunday, 1 = Monday.
export const getPeriod = (scope: Scope, date: Date, weekStart = 1): Period => {
  const [start, end] = bounds(scope, date, weekStart);
  const last = new Date(end);
  last.setDate(last.getDate() - 1);
  return {
    from: toLocalDate(start),
    to: toLocalDate(last),
    // Rounded: a DST day is 23 or 25 hours long.
    days: Math.round((end.getTime() - start.getTime()) / 86_400_000),
  };
};
