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
