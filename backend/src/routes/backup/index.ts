import { db } from "@db/index.js";
import { entriesTable, savedEntriesTable, settingsTable } from "@db/schema.js";
import { loadCategoryIds } from "@routes/categories/index.js";
import { loadSettings } from "@routes/settings/index.js";
import { asc } from "drizzle-orm";
import { Router } from "express";
import { BACKUP_VERSION } from "./consts.js";
import { backupSchema } from "./schemas.js";

export const backupRouter = Router();

backupRouter.get("/", async (_req, res) => {
  const [entries, saved, settings] = await Promise.all([
    db
      .select()
      .from(entriesTable)
      .orderBy(asc(entriesTable.date), asc(entriesTable.createdAt)),
    db
      .select()
      .from(savedEntriesTable)
      .orderBy(asc(savedEntriesTable.createdAt)),
    loadSettings(),
  ]);
  res.json({
    version: BACKUP_VERSION,
    createdAt: new Date().toISOString(),
    entries,
    saved,
    settings,
  });
});

backupRouter.put("/", async (req, res) => {
  const backup = backupSchema(await loadCategoryIds()).parse(req.body);
  await db.transaction(async (tx) => {
    await tx.delete(entriesTable);
    await tx.delete(savedEntriesTable);
    await tx.delete(settingsTable);
    if (backup.entries.length) {
      await tx.insert(entriesTable).values(backup.entries);
    }
    if (backup.saved.length) {
      await tx.insert(savedEntriesTable).values(backup.saved);
    }
    await tx.insert(settingsTable).values(backup.settings);
  });
  res.json({ entries: backup.entries.length });
});
