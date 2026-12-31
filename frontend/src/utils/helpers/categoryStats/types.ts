import type { Category, Entry } from "@services/entries/types";
import type { Period, Scope } from "../period/types";

export type CategoryStatsInput = {
  entries: Pick<Entry, "date" | "category" | "name" | "minutes">[];
  category: Category;
  scope: Scope;
  period: Period;
  today: string;
  weekStart: number;
  plan: number;
  daysPerWeek: number;
};

export type CategoryBar = { from: string; to: string; minutes: number };
