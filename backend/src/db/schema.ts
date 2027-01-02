import type { Settings } from "@utils/consts/settings/index.js";
import { sql } from "drizzle-orm";
import {
  boolean,
  check,
  date,
  index,
  integer,
  jsonb,
  pgTable,
  text,
  timestamp,
  uniqueIndex,
  uuid,
} from "drizzle-orm/pg-core";

// The six on the start come with the migration; their name stays null until
// renamed, so the app shows them in the phone's language.
export const categoriesTable = pgTable("categories", {
  id: text("id").primaryKey(),
  name: text("name"),
  icon: text("icon").notNull(),
  color: text("color").notNull(),
  // What it is, for comparing with friends later; the form never asks.
  kind: text("kind").notNull().default("other"),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

export const entriesTable = pgTable(
  "entries",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    // The phone's local day ('YYYY-MM-DD'), never derived from a UTC timestamp.
    date: date("date").notNull(),
    category: text("category").notNull(),
    name: text("name").notNull(),
    minutes: integer("minutes").notNull(),
    // Only for from–to entries: minutes of the day. from >= to started the day
    // before; the entry is saved once, on its end day.
    from: integer("from"),
    to: integer("to"),
    note: text("note").notNull().default(""),
    // The routine that added it by itself; a manual plus leaves it empty.
    savedId: uuid("saved_id"),
    createdAt: timestamp("created_at", { withTimezone: true })
      .notNull()
      .defaultNow(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
    // Deleted entries stay, hidden everywhere: undo brings them back, and a
    // routine will not add one again that was deleted.
    deletedAt: timestamp("deleted_at", { withTimezone: true }),
  },
  (table) => [
    index("entries_date_idx").on(table.date),
    // Deleted rows count too, so a deleted automatic entry never comes back.
    uniqueIndex("entries_saved_date_idx").on(table.savedId, table.date),
  ],
);

export const savedEntriesTable = pgTable("saved_entries", {
  id: uuid("id").primaryKey().defaultRandom(),
  category: text("category").notNull(),
  name: text("name").notNull(),
  minutes: integer("minutes").notNull(),
  from: integer("from"),
  to: integer("to"),
  // The Routines tab's order, lowest first.
  position: integer("position").notNull().default(0),
  // Added by itself on these weekdays (1 Monday), from `since` on; every day
  // up to `doneTo` is filled already.
  auto: jsonb("auto").$type<{
    days: number[];
    since: string;
    doneTo: string;
  }>(),
  createdAt: timestamp("created_at", { withTimezone: true })
    .notNull()
    .defaultNow(),
});

// shortcut: one row for everyone (id 1), no accounts yet; key it by user in stage 2.
export const settingsTable = pgTable(
  "settings",
  {
    id: integer("id").primaryKey().default(1),
    order: jsonb("order").$type<Settings["order"]>().notNull(),
    weekStart: integer("week_start").$type<Settings["weekStart"]>().notNull(),
    hidden: jsonb("hidden")
      .$type<Settings["hidden"]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    startDone: boolean("start_done").notNull().default(false),
    entryType: jsonb("entry_type")
      .$type<Settings["entryType"]>()
      .notNull()
      .default(sql`'{"sleep":"span"}'::jsonb`),
    savedAsked: jsonb("saved_asked")
      .$type<Settings["savedAsked"]>()
      .notNull()
      .default(sql`'[]'::jsonb`),
    calendarRings: text("calendar_rings")
      .$type<Settings["calendarRings"]>()
      .notNull()
      .default("categories"),
    historyPercent: boolean("history_percent").notNull().default(false),
    timeFormat: text("time_format")
      .$type<Settings["timeFormat"]>()
      .notNull()
      .default("short"),
    background: jsonb("background")
      .$type<Settings["background"]>()
      .notNull()
      .default(
        sql`'{"hills":true,"clouds":true,"stars":true,"glow":true}'::jsonb`,
      ),
    numbers: jsonb("numbers")
      .$type<Settings["numbers"]>()
      .notNull()
      .default(sql`'{"show":true,"slots":["plan","goals","end"]}'::jsonb`),
  },
  (table) => [check("settings_single_row", sql`${table.id} = 1`)],
);

// A week template per category. A change makes a new row from that day on, so
// past days keep the plan they had; a second change on the same day overwrites.
export const plansTable = pgTable(
  "plans",
  {
    id: uuid("id").primaryKey().defaultRandom(),
    category: text("category").notNull(),
    from: date("from").notNull(),
    minutes: integer("minutes").notNull(),
    // Weekdays, 1 is Monday.
    days: jsonb("days").$type<number[]>().notNull(),
    updatedAt: timestamp("updated_at", { withTimezone: true })
      .notNull()
      .defaultNow()
      .$onUpdate(() => new Date()),
  },
  (table) => [
    uniqueIndex("plans_category_from_idx").on(table.category, table.from),
  ],
);
