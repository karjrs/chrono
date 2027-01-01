import type { Category, DayEntry, Entry } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import { fromLocalDate, shiftDay } from "../localDate";
import { periodPlan } from "../periodPlan";
import { splitDay } from "../span";

// Search ignores case and Polish letters: "ksiazka" finds "książka".
export const plainText = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/ł/g, "l");

export type HistoryDay = {
  date: string;
  all: DayEntry[];
  hits: DayEntry[];
  minutes: number;
};

const add = (map: Map<Category, number>, key: Category, value: number) =>
  map.set(key, (map.get(key) ?? 0) + value);

// shortcut: a year back from `until`, all in memory; page the entries from the
// backend by date when histories get longer.
export const HISTORY_DAYS = 365;

// The days with matching entries, newest first, and what the card sums up.
export const historyOf = ({
  entries,
  until,
  query,
  picked,
  nameOf,
}: {
  entries: Entry[];
  until: string;
  query: string;
  picked: Category[];
  nameOf: (category: Category) => string;
}) => {
  const byDate = new Map<string, Entry[]>();
  for (const entry of entries)
    byDate.set(entry.date, [...(byDate.get(entry.date) ?? []), entry]);
  const q = plainText(query.trim());
  const find = !!q || picked.length > 0;
  const days: HistoryDay[] = [];
  const by = new Map<Category, number>();
  const time = new Map<Category, number>();
  // A night split at midnight is still one entry.
  const ids = new Set<string>();
  let total = 0;
  let first = until;
  // Each category's first day with an entry.
  const starts = new Map<Category, string>();
  for (let i = 0; i <= HISTORY_DAYS; i++) {
    const date = shiftDay(until, -i);
    const all = splitDay(
      byDate.get(date) ?? [],
      byDate.get(shiftDay(date, 1)) ?? [],
    ).sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    if (all.length) first = date;
    for (const entry of all) {
      add(time, entry.category, entry.minutes);
      starts.set(entry.category, date);
    }
    const hits = all.filter(
      (entry) =>
        (!picked.length || picked.includes(entry.category)) &&
        (!q ||
          plainText(
            `${entry.name} ${entry.note} ${nameOf(entry.category)}`,
          ).includes(q)),
    );
    if (!hits.length) continue;
    const minutes = hits.reduce((sum, entry) => sum + entry.minutes, 0);
    for (const entry of hits) {
      add(by, entry.category, entry.minutes);
      ids.add(entry.id);
    }
    total += minutes;
    days.push({ date, all, hits, minutes });
  }
  return { days, find, by, time, total, count: ids.size, first, starts };
};

// What the card compares the results with: the plan of the picked
// categories, else the time of the categories searched in, else all time.
export const historyBase = ({
  history,
  picked,
  query,
  plans,
  until,
  added = new Map(),
}: {
  history: ReturnType<typeof historyOf>;
  picked: Category[];
  query: string;
  plans: Plan[];
  until: string;
  // The local day each category was added.
  added?: Map<Category, string>;
}) => {
  const ids = [...history.by.keys()].sort(
    (a, b) => (history.by.get(b) ?? 0) - (history.by.get(a) ?? 0),
  );
  const searched = query.trim() !== "";
  const from = picked.length ? picked : ids.length === 1 ? ids : undefined;
  // A category added later has no plan for the time before it, unless it
  // has entries from then.
  const startOf = (id: Category) => {
    const own = [added.get(id), history.starts.get(id)]
      .filter((day): day is string => !!day)
      .sort()[0];
    return own && own > history.first ? own : history.first;
  };
  const daysFrom = (start: string) =>
    Math.round(
      (fromLocalDate(until).getTime() - fromLocalDate(start).getTime()) /
        86_400_000,
    ) + 1;
  const plan = searched
    ? 0
    : picked.reduce((sum, id) => {
        const start = startOf(id);
        return sum + periodPlan(plans, id, start, daysFrom(start));
      }, 0);
  const timeOf = (list: Category[]) =>
    list.reduce((sum, id) => sum + (history.time.get(id) ?? 0), 0);
  const kind = plan
    ? "plan"
    : searched && from
      ? from.length === 1
        ? "one"
        : "many"
      : "all";
  const base =
    kind === "plan"
      ? plan
      : kind === "all"
        ? timeOf([...history.time.keys()])
        : timeOf(from ?? []);
  return { ids, plan, base, kind } as const;
};
