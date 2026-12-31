import { db } from "@db/index.js";
import { settingsTable } from "@db/schema.js";
import { DEFAULT_SETTINGS } from "@utils/consts/settings/index.js";
import { Router } from "express";
import { updateSettingsSchema } from "./schemas.js";

export const settingsRouter = Router();

// Stored settings, or the defaults until something is saved.
const load = async () => {
  const [row] = await db.select().from(settingsTable);
  if (!row) return DEFAULT_SETTINGS;
  const { id: _, ...settings } = row;
  return settings;
};

settingsRouter.get("/", async (_req, res) => {
  res.json(await load());
});

settingsRouter.patch("/", async (req, res) => {
  const changes = updateSettingsSchema.parse(req.body);
  const current = await load();
  const settings = {
    ...current,
    ...changes,
    planMinutes: { ...current.planMinutes, ...changes.planMinutes },
    daysPerWeek: { ...current.daysPerWeek, ...changes.daysPerWeek },
  };
  await db
    .insert(settingsTable)
    .values(settings)
    .onConflictDoUpdate({ target: settingsTable.id, set: settings });
  res.json(settings);
});
