import type { Category } from "@services/entries/types";

export type StartRowProps = {
  category: Category;
  plan: number;
  on: boolean;
  onFlip: () => void;
  onPlan: (minutes: number) => void;
};
