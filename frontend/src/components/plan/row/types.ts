import type { Category } from "@services/entries/types";
import type { Plan } from "@services/plans/types";

export type PlanRowProps = {
  category: Category;
  rank: number;
  plan: Plan;
  weekStart: 0 | 1;
  onOpen: () => void;
};
