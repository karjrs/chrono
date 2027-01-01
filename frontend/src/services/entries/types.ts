// A category id: one of the six on the start (sleep, work…) or a UUID.
export type Category = string;

export type Entry = {
  id: string;
  date: string;
  category: Category;
  name: string;
  minutes: number;
  // Only from–to entries: minutes of the day. from >= to started the day
  // before; the entry is saved once, on its end day.
  from?: number | null;
  to?: number | null;
  note: string;
  // The routine that added it by itself.
  savedId?: string | null;
  createdAt: string;
  updatedAt: string;
};

export type EntryInput = Pick<
  Entry,
  "date" | "category" | "name" | "minutes" | "note" | "from" | "to"
>;

// One day's share of an entry: an entry over midnight shows on both days,
// `minutes` being that day's part.
export type DayEntry = Entry & { part?: "from" | "to" };

export type EntryRange = { from: string; to: string };

// The id is made on the phone (crypto.randomUUID), so an entry added offline
// can be edited or deleted before it reaches the server.
// An undone delete sends its old createdAt, so the entry returns to its place.
export type EntryCreate = EntryInput & { id: string; createdAt?: string };

export type EntryUpdate = Partial<EntryInput> & { id: string };

export type EntryChange =
  | { type: "create"; entry: EntryCreate }
  | { type: "update"; changes: EntryUpdate }
  | { type: "delete"; id: string }
  | { type: "deleteAll" };
