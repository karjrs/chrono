import type { Category } from "@services/entries/types";

export type TodayPreviewMapProps = {
  shape: "months" | "dial";
  category: Category;
  name: string;
  year: number;
  // One a day of the year, from yearLevels.
  levels: number[];
  weekStart: 0 | 1;
};
