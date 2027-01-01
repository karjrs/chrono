import { planDays, planMinutes } from "@routes/plans/schemas.js";
import { COLORS, ICONS } from "@utils/consts/categories/index.js";
import {
  AT_LEAST_ONE_FIELD_REQUIRED,
  CATEGORY_REQUIRED,
  ENTRY_TYPE_INVALID,
  INVALID_DATE,
  INVALID_ID,
  NAME_REQUIRED,
  NAME_TOO_LONG,
} from "@utils/consts/errors/index.js";
import { z } from "zod";

const look = {
  name: z
    .string(NAME_REQUIRED)
    .trim()
    .min(1, NAME_REQUIRED)
    .max(14, NAME_TOO_LONG),
  icon: z.enum(ICONS, CATEGORY_REQUIRED),
  color: z.enum(COLORS, CATEGORY_REQUIRED),
};

// A new category comes with its plan, from the phone's today.
export const createCategorySchema = z.object({
  id: z.uuid(INVALID_ID).optional(),
  ...look,
  minutes: planMinutes,
  days: planDays,
  from: z.iso.date(INVALID_DATE),
  entryType: z.enum(["duration", "span"], ENTRY_TYPE_INVALID),
});

export const updateCategorySchema = z
  .object(look)
  .partial()
  .refine((changes) => Object.keys(changes).length > 0, {
    message: AT_LEAST_ONE_FIELD_REQUIRED,
  });

export const categoryIdSchema = z.object({ id: z.string().min(1) });

// Without `move` the category's entries and routines go with it.
export const deleteCategorySchema = z.object({
  move: z.string().min(1).optional(),
});
