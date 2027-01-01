import {
  CATEGORY_REQUIRED,
  INVALID_DATE,
  PLAN_DAYS_INVALID,
  PLAN_INVALID,
} from "@utils/consts/errors/index.js";
import { z } from "zod";

export const planMinutes = z
  .int(PLAN_INVALID)
  .min(15, PLAN_INVALID)
  .max(24 * 60, PLAN_INVALID)
  .multipleOf(15, PLAN_INVALID);

export const planDays = z
  .array(
    z
      .int(PLAN_DAYS_INVALID)
      .min(1, PLAN_DAYS_INVALID)
      .max(7, PLAN_DAYS_INVALID),
    PLAN_DAYS_INVALID,
  )
  .min(1, PLAN_DAYS_INVALID)
  .refine((days) => new Set(days).size === days.length, PLAN_DAYS_INVALID)
  .transform((days) => [...days].sort());

// `from` is the phone's local day the change was made on.
export const setPlanSchema = (categories: string[]) =>
  z.object({
    category: z.enum(categories, CATEGORY_REQUIRED),
    from: z.iso.date(INVALID_DATE),
    minutes: planMinutes,
    days: planDays,
  });
