import {
  AT_LEAST_ONE_FIELD_REQUIRED,
  CALENDAR_RINGS_INVALID,
  ENTRY_TYPE_INVALID,
  HIDDEN_INVALID,
  HISTORY_PERCENT_INVALID,
  ORDER_INVALID,
  SAVED_ASKED_INVALID,
  START_DONE_INVALID,
  WEEK_START_INVALID,
} from "@utils/consts/errors/index.js";
import { z } from "zod";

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
    weekStart: z.union([z.literal(0), z.literal(1)], WEEK_START_INVALID),
    startDone: z.boolean(START_DONE_INVALID),
    entryType: z.partialRecord(
      category(ENTRY_TYPE_INVALID),
      z.enum(["duration", "span"], ENTRY_TYPE_INVALID),
      ENTRY_TYPE_INVALID,
    ),
    savedAsked: z.array(
      z.string(SAVED_ASKED_INVALID).max(300, SAVED_ASKED_INVALID),
      SAVED_ASKED_INVALID,
    ),
    calendarRings: z.enum(["categories", "single"], CALENDAR_RINGS_INVALID),
    historyPercent: z.boolean(HISTORY_PERCENT_INVALID),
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

// Every field optional: the route merges it over the stored settings.
export const updateSettingsSchema = (categories: string[]) =>
  z
    .object(fieldsOf(categories))
    .partial()
    .refine((settings) => Object.keys(settings).length > 0, {
      message: AT_LEAST_ONE_FIELD_REQUIRED,
    });
