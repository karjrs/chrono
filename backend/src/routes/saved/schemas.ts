import { entryFields, withSpan } from "@routes/entries/schemas.js";
import {
  AT_LEAST_ONE_FIELD_REQUIRED,
  AUTO_INVALID,
  INVALID_ID,
  POSITION_INVALID,
} from "@utils/consts/errors/index.js";
import { z } from "zod";

const position = z.int(POSITION_INVALID).min(0, POSITION_INVALID);
const day = z.iso.date(AUTO_INVALID);
const auto = z
  .object(
    {
      days: z
        .array(z.int(AUTO_INVALID).min(1, AUTO_INVALID).max(7, AUTO_INVALID))
        .min(1, AUTO_INVALID)
        .refine((days) => new Set(days).size === days.length, AUTO_INVALID),
      since: day,
      doneTo: day,
    },
    AUTO_INVALID,
  )
  .nullable();

// The phone's day and minute: a from–to routine is added after its end.
const DAY_MS = 24 * 60 * 60 * 1000;

export const fillSchema = z.object({
  // A phone clock years ahead would fill years of entries; a day covers zones.
  today: z.iso
    .date(AUTO_INVALID)
    .refine(
      (day) => day <= new Date(Date.now() + DAY_MS).toISOString().slice(0, 10),
      AUTO_INVALID,
    ),
  minute: z
    .int(AUTO_INVALID)
    .min(0, AUTO_INVALID)
    .max(24 * 60 - 1, AUTO_INVALID),
});

export const createSavedSchema = (categories: string[]) =>
  entryFields(categories)
    .pick({ category: true, name: true, minutes: true, from: true, to: true })
    .extend({
      id: z.uuid(INVALID_ID).optional(),
      position: position.optional(),
      auto: auto.optional(),
    });

export const updateSavedSchema = (categories: string[]) =>
  withSpan(
    entryFields(categories)
      .pick({ category: true, name: true, minutes: true, from: true, to: true })
      .extend({ position, auto })
      .partial()
      .refine((saved) => Object.keys(saved).length > 0, {
        message: AT_LEAST_ONE_FIELD_REQUIRED,
      }),
  );
