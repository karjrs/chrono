import { z } from "zod";

// Mirrors backend/src/routes/categories/schemas.ts, kept in sync by hand.
export const schema = z.object({
  name: z.string().trim().min(1, "nameRequired").max(14, "nameTooLong"),
  icon: z.string().min(1),
  color: z.string().min(1),
  entryType: z.enum(["duration", "span"]),
  minutes: z.number(),
  days: z.array(z.number()).min(1, "planDaysInvalid"),
});
