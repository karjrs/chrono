import type { Category } from "@services/entries/types";

export type TodayPreviewChartProps = {
  category: Category;
  title: string;
  bars: { label: string; minutes: number }[];
  plan: number;
  selected: number;
};
