import {
  AT_LEAST_ONE_FIELD_REQUIRED,
  CATEGORY_REQUIRED,
  DURATION_REQUIRED,
  DURATION_TOO_LONG,
  INVALID_DATE,
  INVALID_ID,
  NAME_REQUIRED,
  RANGE_INVALID,
  SPAN_INVALID,
} from "@utils/consts/errors/index.js";
import { z } from "zod";

const day = z.iso.date(INVALID_DATE);
const minuteOfDay = z
  .int(SPAN_INVALID)
  .min(0, SPAN_INVALID)
  .max(24 * 60 - 1, SPAN_INVALID);

// Built from the category ids of the request: an unknown one is a 400.
export const entryFields = (categories: string[]) =>
  z.object({
    date: day,
    category: z.enum(categories, CATEGORY_REQUIRED),
    name: z.string(NAME_REQUIRED).trim().min(1, NAME_REQUIRED),
    minutes: z
      .int(DURATION_REQUIRED)
      .min(1, DURATION_REQUIRED)
      .max(24 * 60, DURATION_TOO_LONG),
    note: z.string().trim().default(""),
    from: minuteOfDay.nullable().optional(),
    to: minuteOfDay.nullable().optional(),
  });

// Both ends or neither, never the same minute.
export const withSpan = <
  T extends z.ZodType<{ from?: number | null; to?: number | null }>,
>(
  schema: T,
) =>
  schema.refine(
    ({ from, to }) =>
      (from == null) === (to == null) && (from == null || from !== to),
    { message: SPAN_INVALID, path: ["to"] },
  );

// The phone may pick the id, so an entry made offline keeps it once synced.
// An undone delete sends its old createdAt, so the entry returns to its place.
export const createEntrySchema = (categories: string[]) =>
  entryFields(categories).extend({
    id: z.uuid(INVALID_ID).optional(),
    savedId: z.uuid(INVALID_ID).nullable().optional(),
    createdAt: z.iso
      .datetime({ offset: true, error: INVALID_DATE })
      .transform((value) => new Date(value))
      .optional(),
  });

export const updateEntrySchema = (categories: string[]) =>
  withSpan(
    entryFields(categories)
      .partial()
      .refine((entry) => Object.keys(entry).length > 0, {
        message: AT_LEAST_ONE_FIELD_REQUIRED,
      }),
  );

// Both ends inclusive; ISO dates compare correctly as strings.
export const rangeSchema = z
  .object({ from: day, to: day })
  .refine((range) => range.to >= range.from, {
    message: RANGE_INVALID,
    path: ["to"],
  });

export const idSchema = z.object({ id: z.uuid(INVALID_ID) });
