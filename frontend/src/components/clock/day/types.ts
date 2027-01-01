import type { Category } from "@services/entries/types";
import type { ClockBigProps } from "../big/types";

export type ClockDayProps = {
  date: string;
  now: Date;
  // In the clock's order, one per category.
  categories: Category[];
  minutes: number[];
  // The Plan shows planned hours: its own caption and label.
  sub?: string;
  label?: string;
} & Pick<ClockBigProps, "parts" | "onPick" | "onIcon" | "iconLabel">;
