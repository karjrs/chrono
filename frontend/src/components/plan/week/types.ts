import type { Category } from "@services/entries/types";

export type PlanWeekDay = {
  key: string;
  text: string;
  // How much of the ring is full; 0 draws no ring.
  part: number;
  under?: string;
  today?: boolean;
};

export type PlanWeekProps = {
  category: Category;
  days: PlanWeekDay[];
};
