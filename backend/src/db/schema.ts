import type { Settings } from "@utils/consts/settings/index.js";
import { sql } from "drizzle-orm";
import {
  check,
  date,
  index,
  integer,
  jsonb,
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

// shortcut: one row for everyone (id 1), no accounts yet; key it by user in stage 2.
export const settingsTable = pgTable(
  "settings",
  {
    id: integer("id").primaryKey().default(1),
    order: jsonb("order").$type<Settings["order"]>().notNull(),
    planMinutes: jsonb("plan_minutes")
      .$type<Settings["planMinutes"]>()
      .notNull(),
    daysPerWeek: jsonb("days_per_week")
      .$type<Settings["daysPerWeek"]>()
      .notNull(),
    weekStart: integer("week_start").$type<Settings["weekStart"]>().notNull(),
  },
  (table) => [check("settings_single_row", sql`${table.id} = 1`)],
);
