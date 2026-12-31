import type { Entry } from "@services/entries/types";
import type { DayRange } from "@utils/helpers/dayRange";

// Milliseconds of `entry` inside `range`; a running entry counts up to `now`.
export const getEntryDuration = (entry: Entry, now: Date, range: DayRange) => {
  const start = Math.max(Date.parse(entry.startedAt), range.from.getTime());
  const end = Math.min(
    entry.endedAt ? Date.parse(entry.endedAt) : now.getTime(),
    range.to.getTime(),
  );
  return Math.max(0, end - start);
};
