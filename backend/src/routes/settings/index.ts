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
  // A parsed partial record has no undefined values, only missing keys.
  const settings = {
    ...current,
    ...changes,
    planMinutes: { ...current.planMinutes, ...changes.planMinutes },
    daysPerWeek: { ...current.daysPerWeek, ...changes.daysPerWeek },
  } as Settings;
  await db
    .insert(settingsTable)
    .values(settings)
    .onConflictDoUpdate({ target: settingsTable.id, set: settings });
  res.json(settings);
});
