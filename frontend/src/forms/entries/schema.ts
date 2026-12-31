import { CATEGORIES } from "@services/entries/consts";
import { toLocalDate } from "@utils/helpers/localDate";
import { z } from "zod";

// Hours and minutes are typed as text (design/PoleCzasu: two digits each);
// empty means 0.
const digits = z.string().trim().regex(/^\d*$/, "durationInvalid");

// Mirrors backend/src/routes/entries/schemas.ts, kept in sync by hand. The
// form splits `minutes` into hours + minutes; errors on the total sit on
// `minutes`, where the backend's `minutes` errors land too. An empty name is
// allowed: the form sends the category's name instead.
export const schema = z
  .object({
    category: z.enum(CATEGORIES, "categoryRequired"),
    name: z.string().trim(),
    hours: digits,
    minutes: digits,
    date: z.iso.date("invalidDate"),
    note: z.string().trim(),
  })
  .superRefine((values, context) => {
    const hours = Number(values.hours || 0);
    const minutes = Number(values.minutes || 0);
    const total = hours * 60 + minutes;
    const fail = (path: "hours" | "minutes" | "date", message: string) =>
      context.addIssue({ code: "custom", path: [path], message });

    if (hours > 24 || total > 24 * 60) fail("minutes", "durationTooLong");
    else if (minutes > 59) fail("minutes", "durationInvalid");
    else if (total === 0) fail("minutes", "durationRequired");
    // ISO dates compare correctly as strings.
    if (values.date > toLocalDate()) fail("date", "dateInFuture");
  });
