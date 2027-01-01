import type { Entry } from "@services/entries/types";

// A routine: a template of an entry.
export type Saved = Pick<
  Entry,
  "id" | "category" | "name" | "minutes" | "from" | "to"
> & {
  // The Routines tab's order, lowest first.
  position: number;
  // Added by itself on these weekdays (1 Monday) from `since` on; the days up
  // to `doneTo` are filled already.
  auto?: { days: number[]; since: string; doneTo: string } | null;
  createdAt: string;
};

export type SavedCreate = Omit<Saved, "createdAt" | "position"> & {
  position?: number;
};

export type SavedUpdate = Partial<Omit<Saved, "id" | "createdAt">> & {
  id: string;
};
