type Category = string;

export type NumberId =
  "plan" | "goals" | "end" | "spare" | "near" | "extra" | "usual" | "none";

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
  // How durations are written: 1h 30m, 1 h 30 min or 1,5 h.
  timeFormat: "short" | "full" | "decimal";
  // Parts of the landscape behind the big clock.
  background: {
    hills: boolean;
    clouds: boolean;
    stars: boolean;
    glow: boolean;
  };
  // The numbers under the overview clock, left to right.
  numbers: { show: boolean; slots: [NumberId, NumberId, NumberId] };
};

export const DEFAULT_SETTINGS: Settings = {
  order: ["sleep", "work", "growth", "sport", "recovery", "chores"],
  weekStart: 1,
  hidden: [],
  startDone: false,
  entryType: { sleep: "span" },
  savedAsked: [],
  calendarRings: "categories",
  historyPercent: false,
  timeFormat: "short",
  background: { hills: true, clouds: true, stars: true, glow: true },
  numbers: { show: true, slots: ["plan", "goals", "end"] },
};
