import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { ne, notInArray } from "drizzle-orm";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeEach, vi } from "vitest";
import {
  categoriesTable,
  entriesTable,
  plansTable,
  savedEntriesTable,
  settingsTable,
} from "./src/db/schema.js";
import { START_CATEGORIES } from "./src/utils/consts/categories/index.js";

// In-memory Postgres per test file, migrated from the real migrations.
const db = drizzle(new PGlite());

await migrate(db, {
  migrationsFolder: fileURLToPath(new URL("./drizzle", import.meta.url)),
});

beforeEach(async () => {
  await db.delete(entriesTable);
  await db.delete(settingsTable);
  await db.delete(savedEntriesTable);
  await db
    .delete(categoriesTable)
    .where(notInArray(categoriesTable.id, START_CATEGORIES));
  // The migration's first template stays, as on a fresh server.
  await db.delete(plansTable).where(ne(plansTable.from, "2000-01-01"));
});

vi.mock("./src/db/index.js", () => ({ db }));
