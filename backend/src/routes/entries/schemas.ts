import {
  ACTIVITY_REQUIRED,
  AT_LEAST_ONE_FIELD_REQUIRED,
  CATEGORY_REQUIRED,
  END_BEFORE_START,
  INVALID_DATE,
  INVALID_ID,
  RANGE_INVALID,
} from "@utils/consts/errors/index.js";
import { z } from "zod";

const date = z.coerce.date(INVALID_DATE);

const entryFields = z.object({
  activity: z.string(ACTIVITY_REQUIRED).trim().min(1, ACTIVITY_REQUIRED),
  category: z.string(CATEGORY_REQUIRED).trim().min(1, CATEGORY_REQUIRED),
  startedAt: date,
  endedAt: date.nullable().optional(),
});

export const createEntrySchema = entryFields.refine(
  (entry) => !entry.endedAt || entry.endedAt > entry.startedAt,
  { message: END_BEFORE_START, path: ["endedAt"] },
);

// The start/end order is checked in the route, against the stored entry.
export const updateEntrySchema = entryFields
  .partial()
  .refine((entry) => Object.keys(entry).length > 0, {
    message: AT_LEAST_ONE_FIELD_REQUIRED,
  });

export const rangeSchema = z
  .object({ from: date, to: date })
  .refine((range) => range.to > range.from, {
    message: RANGE_INVALID,
    path: ["to"],
  });

export const idSchema = z.object({ id: z.uuid(INVALID_ID) });
