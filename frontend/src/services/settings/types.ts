import type { Category } from "@services/entries/types";

// Mirrors backend/src/utils/consts/settings.
export type Settings = {
  order: Category[];
  weekStart: 0 | 1;
  hidden: Category[];
  startDone: boolean;
  // A missing category is "duration".
  entryType: Partial<Record<Category, "duration" | "span">>;
  // "category/name" in lower case: asked once whether to keep it as a routine.
  savedAsked: string[];
  // Calendar rings split by category or in one colour.
  calendarRings: "categories" | "single";
  // The History card shows the percent page.
  historyPercent: boolean;
};

export type SettingsChanges = Partial<Settings>;
