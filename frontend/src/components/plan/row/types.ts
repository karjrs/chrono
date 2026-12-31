import type { Category } from "@services/entries/types";

export type PlanRowProps = {
  category: Category;
  // Priority, 1 = most important.
  rank: number;
  // Daily plan in minutes.
  plan: number;
  daysPerWeek: number;
  first: boolean;
  last: boolean;
  onUp: () => void;
  onDown: () => void;
  onPlan: (minutes: number) => void;
};
