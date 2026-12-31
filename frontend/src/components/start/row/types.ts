import type { Category } from "@services/entries/types";

export type StartRowProps = {
  category: Category;
  plan: number;
  onPlan: (minutes: number) => void;
};
