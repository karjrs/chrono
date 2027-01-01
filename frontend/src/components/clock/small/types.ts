import type { Category } from "@services/entries/types";

export type ClockSmallProps = {
  category: Category;
  icon?: string;
  minutes: number;
  goal: number;
  sub: string;
};
