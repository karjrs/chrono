import { toLocalDate } from "@utils/helpers/localDate";
import { z } from "zod";

// Hours and minutes are typed as text; empty means 0.
const digits = z.string().trim().regex(/^\d*$/, "durationInvalid");

// Mirrors backend/src/routes/entries/schemas.ts, kept in sync by hand. The
// form splits `minutes` into hours + minutes; errors on the total sit on
// `minutes`, where the backend's `minutes` errors land too. An empty name is
// allowed: the form sends the category's name instead.
export const schema = z
  .object({
    category: z.string().min(1, "categoryRequired"),
    name: z.string().trim(),
    hours: digits,
    minutes: digits,
    // From–to entries: "HH:MM" from <input type="time">.
    span: z.boolean(),
    // Routines only: added by itself on these weekdays.
    auto: z.boolean(),
    autoDays: z.array(z.number()),
    from: z.string(),
    to: z.string(),
    date: z.iso.date("invalidDate"),
    note: z.string().trim(),
  })
  .superRefine((values, context) => {
    const hours = Number(values.hours || 0);
    const minutes = Number(values.minutes || 0);
    const total = hours * 60 + minutes;
    const fail = (path: "hours" | "minutes" | "date" | "to", message: string) =>
      context.addIssue({ code: "custom", path: [path], message });
    const time = /^\d{2}:\d{2}$/;

    if (values.span) {
      if (!time.test(values.from) || !time.test(values.to))
        fail("to", "spanRequired");
      else if (values.from === values.to) fail("to", "spanInvalid");
    } else if (hours > 24 || total > 24 * 60)
      fail("minutes", "durationTooLong");
    else if (minutes > 59) fail("minutes", "durationInvalid");
    else if (total === 0) fail("minutes", "durationRequired");
    if (values.date > toLocalDate()) fail("date", "dateInFuture");
  });
