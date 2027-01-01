import type { Category } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import { fromLocalDate, shiftDay } from "../localDate";

// 1 Monday … 7 Sunday, as in Plan.days.
export const weekdayOf = (date: string) =>
  ((fromLocalDate(date).getDay() + 6) % 7) + 1;

// The template in force on `date`: the latest one from that day or before.
// Days before the first template use the first one.
export const planOn = (plans: Plan[], category: Category, date: string) => {
  const mine = plans
    .filter((plan) => plan.category === category)
    .sort((a, b) => a.from.localeCompare(b.from));
  return mine.findLast((plan) => plan.from <= date) ?? mine[0];
};

export const plannedOn = (plans: Plan[], category: Category, date: string) => {
  const plan = planOn(plans, category, date);
  return plan?.days.includes(weekdayOf(date)) ? plan.minutes : 0;
};

// Each day counts with the template it had then.
export const periodPlan = (
  plans: Plan[],
  category: Category,
  from: string,
  days: number,
) => {
  let total = 0;
  for (let i = 0; i < days; i++) {
    total += plannedOn(plans, category, shiftDay(from, i));
  }
  return total;
};
