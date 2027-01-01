import type { Category } from "@services/entries/types";

export type TodayProgressRowProps = {
  category: Category;
  minutes: number;
  goal: number;
  sub: string;
  label: string;
  onPress: () => void;
};
