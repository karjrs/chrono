import type { CATEGORIES } from "../categories/index.js";

type Category = (typeof CATEGORIES)[number];

export type Settings = {
  order: Category[];
  planMinutes: Record<Category, number>;
  daysPerWeek: Record<Category, number>;
  weekStart: 0 | 1;
  hidden: Category[];
  startDone: boolean;
};

export const DEFAULT_SETTINGS: Settings = {
  order: ["sleep", "work", "growth", "sport", "recovery", "chores"],
  planMinutes: {
    sleep: 480,
    work: 480,
    growth: 90,
    sport: 60,
    recovery: 90,
    chores: 90,
  },
  daysPerWeek: {
    sleep: 7,
    work: 5,
    growth: 5,
    sport: 4,
    recovery: 7,
    chores: 7,
  },
  weekStart: 1,
  hidden: [],
  startDone: false,
};
