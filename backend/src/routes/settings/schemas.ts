import {
  AT_LEAST_ONE_FIELD_REQUIRED,
  DAYS_PER_WEEK_INVALID,
  HIDDEN_INVALID,
  ORDER_INVALID,
  PLAN_INVALID,
  START_DONE_INVALID,
  WEEK_START_INVALID,
} from "@utils/consts/errors/index.js";
import { z } from "zod";

const plan = z
  .int(PLAN_INVALID)
  .min(15, PLAN_INVALID)
  .max(24 * 60, PLAN_INVALID)
  .multipleOf(15, PLAN_INVALID);

const days = z
  .int(DAYS_PER_WEEK_INVALID)
  .min(1, DAYS_PER_WEEK_INVALID)
  .max(7, DAYS_PER_WEEK_INVALID);

const fieldsOf = (categories: string[]) => {
  const category = (error: string) => z.enum(categories, error);
  return {
    order: z
      .array(category(ORDER_INVALID), ORDER_INVALID)
      .refine(
        (order) =>
          order.length === categories.length &&
          new Set(order).size === categories.length,
        ORDER_INVALID,
      ),
    planMinutes: z.record(category(PLAN_INVALID), plan, PLAN_INVALID),
    daysPerWeek: z.record(
      category(DAYS_PER_WEEK_INVALID),
      days,
      DAYS_PER_WEEK_INVALID,
    ),
    weekStart: z.union([z.literal(0), z.literal(1)], WEEK_START_INVALID),
    startDone: z.boolean(START_DONE_INVALID),
    hidden: z
      .array(category(HIDDEN_INVALID), HIDDEN_INVALID)
      .refine(
        (hidden) =>
          hidden.length < categories.length &&
          new Set(hidden).size === hidden.length,
        HIDDEN_INVALID,
      ),
  };
};

export const settingsSchema = (categories: string[]) =>
  z.object(fieldsOf(categories));

// Every field optional, and inside planMinutes / daysPerWeek every category
// too: the Plan screen changes one value at a time. The route merges it over
// the stored settings.
export const updateSettingsSchema = (categories: string[]) => {
  const category = (error: string) => z.enum(categories, error);
  return z
    .object({
      ...fieldsOf(categories),
      planMinutes: z.partialRecord(category(PLAN_INVALID), plan, PLAN_INVALID),
      daysPerWeek: z.partialRecord(
        category(DAYS_PER_WEEK_INVALID),
        days,
        DAYS_PER_WEEK_INVALID,
      ),
    })
    .partial()
    .refine((settings) => Object.keys(settings).length > 0, {
      message: AT_LEAST_ONE_FIELD_REQUIRED,
    });
};
