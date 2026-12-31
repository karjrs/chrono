import type { Category } from "@services/entries/types";

// Mirrors backend/src/utils/consts/settings.
export type Settings = {
  order: Category[];
  planMinutes: Record<Category, number>;
  daysPerWeek: Record<Category, number>;
  weekStart: 0 | 1;
  hidden: Category[];
  startDone: boolean;
};

export type SettingsChanges = Partial<
  Omit<Settings, "planMinutes" | "daysPerWeek">
> & {
  // Only the categories that change; a missing key keeps its value.
  planMinutes?: Settings["planMinutes"];
  daysPerWeek?: Settings["daysPerWeek"];
};
