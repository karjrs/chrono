import { z } from "zod";

// Mirrors backend/src/routes/entries/schemas.ts, kept in sync by hand.
export const schema = z.object({
  activity: z.string().trim().min(1, "activityRequired"),
  category: z.string().trim().min(1, "categoryRequired"),
});
