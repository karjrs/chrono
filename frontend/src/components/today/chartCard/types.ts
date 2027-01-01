import type { Category } from "@services/entries/types";

export type TodayChartCardProps = {
  category: Category;
  bars: { label: string; minutes: number }[];
  // The bar of today, or the period's last one.
  selected: number;
  label: string;
  onPress: () => void;
};
