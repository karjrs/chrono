import type { CATEGORIES } from "../categories/index.js";

type Category = (typeof CATEGORIES)[number];

export type Settings = {
  // Category ids by priority, each exactly once.
  order: Category[];
  // Daily plan per category, 15–1440 minutes in steps of 15.
  planMinutes: Record<Category, number>;
  // How many days a week each category is planned for, 1–7.
  daysPerWeek: Record<Category, number>;
  // 0 = Sunday, 1 = Monday.
  weekStart: 0 | 1;
};

// From design/CHRONO.md.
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
};
