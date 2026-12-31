import type { Scope } from "../period/types";

export type PeriodPlanInput = {
  scope: Scope;
  plan: number;
  daysPerWeek: number;
  days: number;
};
