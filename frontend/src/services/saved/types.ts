import type { Entry } from "@services/entries/types";

export type Saved = Pick<Entry, "id" | "category" | "name" | "minutes"> & {
  createdAt: string;
};

export type SavedCreate = Omit<Saved, "createdAt">;
