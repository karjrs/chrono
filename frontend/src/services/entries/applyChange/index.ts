import type { Entry, EntryChange, EntryRange } from "../types";

const byDay = (a: Entry, b: Entry) =>
  a.date.localeCompare(b.date) || a.createdAt.localeCompare(b.createdAt);

// The list of `range` after `change`, as the server will have it. `known` is
// the edited entry as any list holds it, since an edit may move it to this range.
export const applyChange = (
  list: Entry[],
  range: EntryRange,
  change: EntryChange,
  known?: Entry,
): Entry[] => {
  const inRange = (entry: Entry) =>
    entry.date >= range.from && entry.date <= range.to;

  switch (change.type) {
    case "create": {
      const now = new Date().toISOString();
      const entry = { ...change.entry, createdAt: now, updatedAt: now };
      return inRange(entry) ? [...list, entry].sort(byDay) : list;
    }
    case "update": {
      const rest = list.filter((entry) => entry.id !== change.changes.id);
      if (!known) return list;
      const entry = { ...known, ...change.changes };
      return inRange(entry) ? [...rest, entry].sort(byDay) : rest;
    }
    case "delete":
      return list.filter((entry) => entry.id !== change.id);
  }
};
