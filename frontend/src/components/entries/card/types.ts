import type { Category } from "@services/entries/types";

export type EntriesCardProps = {
  // Largest first: the arc's colours and the icons in its middle.
  parts: { category: Category; share: number }[];
  minutes: number;
  percent: number;
  valueText: string;
  percentText: string;
  note: string;
  names: string;
  // The page with the percent, kept in the settings.
  onPercent: boolean;
  onPage: (percent: boolean) => void;
};
