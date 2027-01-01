import type { Category } from "@services/entries/types";

export type TodayViewHeadingProps = {
  heading: string;
  active: number;
  count: number;
  onNext: () => void;
  // Dots in this category's colour; none = plain ink.
  category?: Category;
};
