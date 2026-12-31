import { wholeHours } from "../wholeHours";
import type { PeriodPlanInput } from "./types";

// Planned minutes of one category for a whole period.
export const getPeriodPlan = ({
  scope,
  plan,
  daysPerWeek,
  days,
}: PeriodPlanInput) => {
  switch (scope) {
    case "day":
      return plan;
    case "week":
      return plan * daysPerWeek;
    default:
      return wholeHours(((plan * daysPerWeek) / 7) * days);
  }
};
