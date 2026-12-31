import type { Category } from "@services/entries/types";

export type PlanRowProps = {
  category: Category;
  rank: number;
  plan: number;
  daysPerWeek: number;
  first: boolean;
  last: boolean;
  onUp: () => void;
  onDown: () => void;
  onPlan: (minutes: number) => void;
};
