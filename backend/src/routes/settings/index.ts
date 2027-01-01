import { db } from "@db/index.js";
import { settingsTable } from "@db/schema.js";
import { loadCategoryIds } from "@routes/categories/index.js";
import {
  DEFAULT_SETTINGS,
  type Settings,
} from "@utils/consts/settings/index.js";
import { Router } from "express";
import { updateSettingsSchema } from "./schemas.js";

export const settingsRouter = Router();

export const loadSettings = async () => {
  const [row] = await db.select().from(settingsTable);
  if (!row) return DEFAULT_SETTINGS;
  const { id: _, ...settings } = row;
  return settings;
};

settingsRouter.get("/", async (_req, res) => {
  res.json(await loadSettings());
});

settingsRouter.patch("/", async (req, res) => {
  const changes = updateSettingsSchema(await loadCategoryIds()).parse(req.body);
  const current = await loadSettings();
  const settings: Settings = { ...current, ...changes };
  await db
    .insert(settingsTable)
    .values(settings)
    .onConflictDoUpdate({ target: settingsTable.id, set: settings });
  res.json(settings);
});
