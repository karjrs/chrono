import { CATEGORIES } from "@utils/consts/categories/index.js";
import {
  AT_LEAST_ONE_FIELD_REQUIRED,
  DAYS_PER_WEEK_INVALID,
  ORDER_INVALID,
  PLAN_INVALID,
  WEEK_START_INVALID,
} from "@utils/consts/errors/index.js";
import { z } from "zod";

const category = (error: string) => z.enum(CATEGORIES, error);

const plan = z
  .int(PLAN_INVALID)
  .min(15, PLAN_INVALID)
  .max(24 * 60, PLAN_INVALID)
  .multipleOf(15, PLAN_INVALID);

const days = z
  .int(DAYS_PER_WEEK_INVALID)
  .min(1, DAYS_PER_WEEK_INVALID)
  .max(7, DAYS_PER_WEEK_INVALID);

// Every field optional, and inside planMinutes / daysPerWeek every category
// too: the Plan screen changes one value at a time. The route merges it over
// the stored settings.
export const updateSettingsSchema = z
  .object({
    order: z
      .array(category(ORDER_INVALID), ORDER_INVALID)
      .refine(
        (order) =>
          order.length === CATEGORIES.length &&
          new Set(order).size === CATEGORIES.length,
        ORDER_INVALID,
      ),
    planMinutes: z.partialRecord(category(PLAN_INVALID), plan, PLAN_INVALID),
    daysPerWeek: z.partialRecord(
      category(DAYS_PER_WEEK_INVALID),
      days,
      DAYS_PER_WEEK_INVALID,
    ),
    weekStart: z.union([z.literal(0), z.literal(1)], WEEK_START_INVALID),
  })
  .partial()
  .refine((settings) => Object.keys(settings).length > 0, {
    message: AT_LEAST_ONE_FIELD_REQUIRED,
  });
