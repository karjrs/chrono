import type { Category, Entry } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import { fromLocalDate, shiftDay, toLocalDate } from "../localDate";
import { plannedOn, planOn } from "../periodPlan";

// Always six weeks, with the end of the month before and the start of the next.
export const monthGrid = (month: string, weekStart: number) => {
  const first = fromLocalDate(month);
  const lead = (first.getDay() - weekStart + 7) % 7;
  const start = toLocalDate(
    new Date(first.getFullYear(), first.getMonth(), 1 - lead),
  );
  return Array.from({ length: 42 }, (_, i) => shiftDay(start, i));
};

// Twelve years a page; the first page ends on this year.
export const yearPage = (year: number, thisYear: number) =>
  thisYear - 11 + 12 * Math.ceil((year - thisYear) / 12);

// Minutes by day and category. An entry over midnight is split between its
// two days, as on the big clock; `whole` counts it on its end day instead,
// as a category's plan does.
export const dayTotals = (entries: Entry[], whole = false) => {
  const totals = new Map<string, Map<Category, number>>();
  const add = (date: string, category: Category, minutes: number) => {
    const day = totals.get(date) ?? new Map<Category, number>();
    day.set(category, (day.get(category) ?? 0) + minutes);
    totals.set(date, day);
  };
  for (const entry of entries) {
    const { from, to } = entry;
    if (!whole && from != null && to != null && from >= to) {
      add(entry.date, entry.category, to);
      add(shiftDay(entry.date, -1), entry.category, 24 * 60 - from);
    } else add(entry.date, entry.category, entry.minutes);
  }
  return totals;
};

// A day ('2026-03-05'), month ('2026-03') or year ('2026') summed up.
export const totalsOf = (
  totals: Map<string, Map<Category, number>>,
  prefix: string,
) => {
  const sum = new Map<Category, number>();
  for (const [date, day] of totals) {
    if (!date.startsWith(prefix)) continue;
    for (const [category, minutes] of day)
      sum.set(category, (sum.get(category) ?? 0) + minutes);
  }
  return sum;
};

// One level a day of the year against that day's plan (the usual one on a day
// off): 0 nothing, 1 under half, 2 under the plan, 3 the plan or more, -1 not yet.
export const yearLevels = (
  totals: Map<string, Map<Category, number>>,
  plans: Plan[],
  category: Category,
  year: number,
  today: string,
) => {
  const usual = planOn(plans, category, today)?.minutes ?? 0;
  const first = `${year}-01-01`;
  const length = (Date.UTC(year + 1, 0, 1) - Date.UTC(year, 0, 1)) / 864e5;
  return Array.from({ length }, (_, i) => {
    const date = shiftDay(first, i);
    if (date > today) return -1;
    const minutes = totals.get(date)?.get(category) ?? 0;
    if (!minutes) return 0;
    const goal = plannedOn(plans, category, date) || usual;
    const part = goal ? minutes / goal : 1;
    return part >= 1 ? 3 : part >= 0.5 ? 2 : 1;
  });
};
