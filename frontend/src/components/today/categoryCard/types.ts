import type { Category } from "@services/entries/types";

export type TodayCategoryCardProps = {
  category: Category;
  minutes: number;
  goal: number;
  // Priority, 1 = most important.
  rank: number;
  onPress: () => void;
};
