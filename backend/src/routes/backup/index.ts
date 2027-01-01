import { db } from "@db/index.js";
import {
  categoriesTable,
  entriesTable,
  plansTable,
  savedEntriesTable,
  settingsTable,
} from "@db/schema.js";
import { loadCategoryIds } from "@routes/categories/index.js";
import { loadPlans } from "@routes/plans/index.js";
import { loadSettings } from "@routes/settings/index.js";
import { asc, isNull, notInArray } from "drizzle-orm";
import { Router } from "express";
import { BACKUP_VERSION } from "./consts.js";
import { backupCategoriesSchema, backupSchema } from "./schemas.js";

export const backupRouter = Router();

backupRouter.get("/", async (_req, res) => {
  const [entries, saved, settings, plans, categories] = await Promise.all([
    db
      .select()
      .from(entriesTable)
      .where(isNull(entriesTable.deletedAt))
      .orderBy(asc(entriesTable.date), asc(entriesTable.createdAt)),
    db
      .select()
      .from(savedEntriesTable)
      .orderBy(asc(savedEntriesTable.createdAt)),
    loadSettings(),
    loadPlans(),
    db.select().from(categoriesTable).orderBy(asc(categoriesTable.createdAt)),
  ]);
  res.json({
    version: BACKUP_VERSION,
    createdAt: new Date().toISOString(),
    entries,
    saved,
    settings,
    categories,
    plans: plans.map(({ id: _, updatedAt: __, ...plan }) => plan),
  });
});

backupRouter.put("/", async (req, res) => {
  const { categories } = backupCategoriesSchema.parse(req.body);
  const backup = backupSchema(
    categories?.map((category) => category.id) ?? (await loadCategoryIds()),
  ).parse(req.body);
  await db.transaction(async (tx) => {
    await tx.delete(entriesTable);
    await tx.delete(savedEntriesTable);
    await tx.delete(settingsTable);
    if (categories) {
      await tx.delete(categoriesTable);
      await tx.insert(categoriesTable).values(categories);
      await tx.delete(plansTable).where(
        notInArray(
          plansTable.category,
          categories.map((category) => category.id),
        ),
      );
    }
    if (backup.entries.length) {
      await tx.insert(entriesTable).values(backup.entries);
    }
    if (backup.saved.length) {
      await tx.insert(savedEntriesTable).values(backup.saved);
    }
    await tx.insert(settingsTable).values(backup.settings);
    if (backup.plans?.length) {
      await tx.delete(plansTable);
      await tx.insert(plansTable).values(backup.plans);
    }
  });
  res.json({ entries: backup.entries.length });
});
