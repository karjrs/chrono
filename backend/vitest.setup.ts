import { fileURLToPath } from "node:url";
import { PGlite } from "@electric-sql/pglite";
import { drizzle } from "drizzle-orm/pglite";
import { migrate } from "drizzle-orm/pglite/migrator";
import { beforeEach, vi } from "vitest";
import {
  entriesTable,
  savedEntriesTable,
  settingsTable,
} from "./src/db/schema.js";

// In-memory Postgres per test file, migrated from the real migrations.
const db = drizzle(new PGlite());

await migrate(db, {
  migrationsFolder: fileURLToPath(new URL("./drizzle", import.meta.url)),
});

beforeEach(async () => {
  await db.delete(entriesTable);
  await db.delete(settingsTable);
  await db.delete(savedEntriesTable);
});

vi.mock("./src/db/index.js", () => ({ db }));
