import type { Category } from "@services/entries/types";

export type ClockSmallProps = {
  category: Category;
  minutes: number;
  goal: number;
  sub: string;
};
