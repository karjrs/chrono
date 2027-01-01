import type { Category, Entry } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import type { Period, Scope } from "../period/types";

export type CategoryStatsInput = {
  entries: Pick<Entry, "date" | "category" | "name" | "minutes">[];
  category: Category;
  scope: Scope;
  period: Period;
  today: string;
  weekStart: number;
  plans: Plan[];
};

export type CategoryBar = { from: string; to: string; minutes: number };
