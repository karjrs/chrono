import type { Category } from "@services/entries/types";
import type { NumberId } from "@services/settings/types";

export type GaugeNumbersInput = {
  // Visible categories, in the clock's order.
  categories: Category[];
  // The period's plan and time per category (0: none).
  planned: Record<Category, number>;
  done: Record<Category, number>;
  // The period holds today.
  live: boolean;
  day: boolean;
  // Minute of the day now.
  now: number;
  // The first sleep routine with hours.
  bed?: { from: number; to: number };
  // Whole days of the period after today.
  after: number;
  // The usual day (or the mean per day of a longer period), 0 when unknown.
  usual: number;
};

export type GaugeNumber =
  | { kind: "left"; minutes: number }
  | { kind: "ready" }
  | { kind: "percent"; percent: number }
  | { kind: "goals"; done: number; of: number }
  | { kind: "bedtime" }
  | { kind: "toBed" | "toMidnight" | "toEnd"; minutes: number }
  | { kind: "daysLeft"; days: number }
  | { kind: "spare"; minutes: number }
  | { kind: "near"; category: Category; minutes: number }
  | { kind: "extra"; minutes: number }
  | { kind: "usual" | "perDay"; minutes: number };

export type GaugeNumbers = Record<NumberId, GaugeNumber | null>;
