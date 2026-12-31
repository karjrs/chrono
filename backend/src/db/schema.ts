import { index, pgTable, text, timestamp, uuid } from "drizzle-orm/pg-core";

// One block of time spent on an activity. `endedAt` null = timer still running.
export const entriesTable = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    activity: text("activity").notNull(),
    category: text("category").notNull(),
    startedAt: timestamp("started_at", { withTimezone: true }).notNull(),
    endedAt: timestamp("ended_at", { withTimezone: true }),
  },
  (table) => [index("entries_started_at_idx").on(table.startedAt)],
);
