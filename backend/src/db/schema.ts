import {
  date,
  index,
  integer,
  pgTable,
  text,
  timestamp,
  uuid,
} from "drizzle-orm/pg-core";

// Time spent on one thing on one local day, typed in by hand (no stopwatch).
export const entriesTable = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // The phone's local day ('YYYY-MM-DD'), never derived from a UTC timestamp.
    date: date("date").notNull(),
    category: text("category").notNull(),
    name: text("name").notNull(),
    minutes: integer("minutes").notNull(),
    note: text("note").notNull().default(""),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [index("entries_date_idx").on(table.date)],
);
