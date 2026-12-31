import type { Category } from "@services/entries/types";

// Mirrors backend/src/utils/consts/settings.
export type Settings = {
  order: Category[];
  planMinutes: Record<Category, number>;
  daysPerWeek: Record<Category, number>;
  weekStart: 0 | 1;
};

// Any subset; planMinutes and daysPerWeek may name only some categories.
export type SettingsChanges = Partial<
  Omit<Settings, "planMinutes" | "daysPerWeek">
> & {
  planMinutes?: Partial<Settings["planMinutes"]>;
  daysPerWeek?: Partial<Settings["daysPerWeek"]>;
};
