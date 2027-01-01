import type { Category } from "@services/entries/types";

export type TodayCategoryCardProps = {
  category: Category;
  minutes: number;
  // The clock's scale: the plan, or the usual day's on a day without one.
  goal: number;
  planned: number;
  rank: number;
  onPress: () => void;
};
