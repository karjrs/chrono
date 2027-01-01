import type { DayEntry, Entry } from "@services/entries/types";
import { fromLocalDate, shiftDay } from "../localDate";

const pad = (value: number) => String(value).padStart(2, "0");

// "7:00", as shown in a list.
export const toClock = (minute: number) =>
  `${Math.floor(minute / 60)}:${pad(minute % 60)}`;

// "07:00", the value of <input type="time">.
export const toTimeInput = (minute: number) =>
  `${pad(Math.floor(minute / 60))}:${pad(minute % 60)}`;

export const fromTimeInput = (value: string) => {
  const [hours, minutes] = value.split(":").map(Number);
  return hours * 60 + minutes;
};

const isNight = (entry: Entry): entry is Entry & { from: number; to: number } =>
  entry.from != null && entry.to != null && entry.from >= entry.to;

// The real length, so the night the clocks change counts 7 or 9 hours.
// Equal hours are a whole day; one entry is at most 24 h, even then.
export const spanMinutes = (date: string, from: number, to: number) => {
  const start = fromLocalDate(from >= to ? shiftDay(date, -1) : date);
  start.setHours(0, from);
  const end = fromLocalDate(date);
  end.setHours(0, to);
  return Math.min(
    24 * 60,
    Math.round((end.getTime() - start.getTime()) / 60_000),
  );
};

// A copied entry or routine on `date`: from–to keeps its hours, its length
// measured again on that day.
export const timeOn = (
  date: string,
  { minutes, from, to }: Pick<Entry, "minutes" | "from" | "to">,
) =>
  from != null && to != null
    ? { from, to, minutes: spanMinutes(date, from, to) }
    : { minutes };

// The day's entries split at midnight: an entry over it gives its end day
// the part up to `to` and the day before the part from `from`.
export const splitDay = (own: Entry[], next: Entry[]): DayEntry[] =>
  [
    ...own.map((entry) =>
      isNight(entry)
        ? { ...entry, part: "to" as const, minutes: entry.to }
        : entry,
    ),
    ...next.filter(isNight).map((entry) => ({
      ...entry,
      part: "from" as const,
      minutes: 24 * 60 - entry.from,
    })),
  ].filter((entry) => entry.minutes > 0);
