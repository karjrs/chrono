import type { Category } from "@services/entries/types";

// Mirrors backend/src/db/schema.ts: a week template in force from `from` on.
export type Plan = {
  category: Category;
  from: string;
  minutes: number;
  // 1 Monday … 7 Sunday.
  days: number[];
};
