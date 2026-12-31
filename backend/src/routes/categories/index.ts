import { db } from "@db/index.js";
import { categoriesTable } from "@db/schema.js";
import { asc } from "drizzle-orm";
import { Router } from "express";

export const categoriesRouter = Router();

// The big clock draws arcs in this order.
const loadCategories = () =>
  db.select().from(categoriesTable).orderBy(asc(categoriesTable.createdAt));

export const loadCategoryIds = async () =>
  (await loadCategories()).map((category) => category.id);

categoriesRouter.get("/", async (_req, res) => {
  res.json(await loadCategories());
});
