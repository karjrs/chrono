import type { Category } from "@services/entries/types";

export type ClockSmallProps = {
  category: Category;
  minutes: number;
  // The plan for the period; the ring is full at 100% and goes no further.
  goal: number;
  // Under the time, e.g. "of 8 h".
  sub: string;
};
