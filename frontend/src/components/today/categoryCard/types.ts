import type { Category } from "@services/entries/types";

export type TodayCategoryCardProps = {
  category: Category;
  minutes: number;
  goal: number;
  rank: number;
  onPress: () => void;
};
