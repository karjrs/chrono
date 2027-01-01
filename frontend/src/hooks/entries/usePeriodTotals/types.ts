import type { Category } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import type { Scope } from "@utils/helpers/period/types";

export type PeriodTotalsInput = {
  scope: Scope;
  offset: number;
  // A week picked in the calendar from another weekday.
  first?: number;
  weekStart: number;
  now: Date;
  ids: Category[];
  plans: Plan[];
};
