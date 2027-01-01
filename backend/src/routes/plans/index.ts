import { db } from "@db/index.js";
import { plansTable } from "@db/schema.js";
import { loadCategoryIds } from "@routes/categories/index.js";
import { asc } from "drizzle-orm";
import { Router } from "express";
import { setPlanSchema } from "./schemas.js";

export const plansRouter = Router();

export const loadPlans = () =>
  db
    .select()
    .from(plansTable)
    .orderBy(asc(plansTable.category), asc(plansTable.from));

plansRouter.get("/", async (_req, res) => {
  res.json(await loadPlans());
});

plansRouter.put("/", async (req, res) => {
  const plan = setPlanSchema(await loadCategoryIds()).parse(req.body);
  const [saved] = await db
    .insert(plansTable)
    .values(plan)
    .onConflictDoUpdate({
      target: [plansTable.category, plansTable.from],
      set: { minutes: plan.minutes, days: plan.days },
    })
    .returning();
  res.json(saved);
});
