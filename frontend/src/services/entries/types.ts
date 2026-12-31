import type { CATEGORIES } from "./consts";

export type Category = (typeof CATEGORIES)[number];

export type Entry = {
  id: string;
  date: string;
  category: Category;
  name: string;
  minutes: number;
  note: string;
  createdAt: string;
  updatedAt: string;
};

export type EntryInput = Pick<
  Entry,
  "date" | "category" | "name" | "minutes" | "note"
>;

// Local days 'YYYY-MM-DD', both included.
export type EntryRange = { from: string; to: string };

// The id is made on the phone (crypto.randomUUID), so an entry added offline
// can be edited or deleted before it reaches the server.
export type EntryCreate = EntryInput & { id: string };

export type EntryUpdate = Partial<EntryInput> & { id: string };

// One change to the cached lists of entries.
export type EntryChange =
  | { type: "create"; entry: EntryCreate }
  | { type: "update"; changes: EntryUpdate }
  | { type: "delete"; id: string };
