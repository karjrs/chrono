import type { Scope } from "../period/types";

export type PeriodPlanInput = {
  scope: Scope;
  // A category's daily plan, in minutes.
  plan: number;
  daysPerWeek: number;
  // Length of the period in days (Period.days).
  days: number;
};
