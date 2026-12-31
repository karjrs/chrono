import { CATEGORIES } from "@services/entries/consts";
import { z } from "zod";

const total = ({ hours, minutes }: { hours: number; minutes: number }) =>
  hours * 60 + minutes;

// Mirrors backend/src/routes/entries/schemas.ts, kept in sync by hand. The
// form splits `minutes` into hours + minutes; errors on the total sit on
// `minutes`, where the backend's `minutes` errors land too.
export const schema = z
  .object({
    category: z.enum(CATEGORIES, "categoryRequired"),
    name: z.string().trim().min(1, "nameRequired"),
    hours: z
      .int("durationInvalid")
      .min(0, "durationInvalid")
      .max(24, "durationTooLong"),
    minutes: z
      .int("durationInvalid")
      .min(0, "durationInvalid")
      .max(59, "durationInvalid"),
    note: z.string().trim(),
  })
  .refine((values) => total(values) > 0, {
    message: "durationRequired",
    path: ["minutes"],
  })
  .refine((values) => total(values) <= 24 * 60, {
    message: "durationTooLong",
    path: ["minutes"],
  });
