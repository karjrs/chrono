import { fromLocalDate, toLocalDate } from "../localDate";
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

// A date inside the period `offset` periods away from the one containing `date`.
export const shiftPeriod = (scope: Scope, date: Date, offset: number) => {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  switch (scope) {
    case "day":
      return new Date(y, m, d + offset);
    case "week":
      return new Date(y, m, d + 7 * offset);
    case "month":
      return new Date(y, m + offset, 1);
    case "year":
      return new Date(y + offset, 0, 1);
  }
};

// How many periods after the one containing `today` the one containing `date` is.
export const periodOffset = (
  scope: Scope,
  today: Date,
  date: Date,
  weekStart = 1,
) => {
  switch (scope) {
    case "day":
    case "week": {
      const days = Math.round(
        (fromLocalDate(getPeriod(scope, date, weekStart).from).getTime() -
          fromLocalDate(getPeriod(scope, today, weekStart).from).getTime()) /
          86_400_000,
      );
      return scope === "day" ? days : days / 7;
    }
    case "month":
      return (
        (date.getFullYear() - today.getFullYear()) * 12 +
        date.getMonth() -
        today.getMonth()
      );
    case "year":
      return date.getFullYear() - today.getFullYear();
  }
};
