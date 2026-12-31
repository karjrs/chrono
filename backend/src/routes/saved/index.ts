import { db } from "@db/index.js";
import { savedEntriesTable } from "@db/schema.js";
import { loadCategoryIds } from "@routes/categories/index.js";
import { idSchema } from "@routes/entries/schemas.js";
import { SAVED_NOT_FOUND } from "@utils/consts/errors/index.js";
import { asc, eq } from "drizzle-orm";
import { Router } from "express";
import { createSavedSchema } from "./schemas.js";

export const savedRouter = Router();

savedRouter.get("/", async (_req, res) => {
  res.json(
    await db
      .select()
      .from(savedEntriesTable)
      .orderBy(asc(savedEntriesTable.createdAt)),
  );
});

savedRouter.post("/", async (req, res) => {
  const input = createSavedSchema(await loadCategoryIds()).parse(req.body);
  const [created] = await db
    .insert(savedEntriesTable)
    .values(input)
    .onConflictDoNothing({ target: savedEntriesTable.id })
    .returning();
  if (created) {
    res.status(201).json(created);
    return;
  }
  // A queued request sent again after the first one got through: no duplicate.
  const [existing] = await db
    .select()
    .from(savedEntriesTable)
    .where(eq(savedEntriesTable.id, input.id ?? ""));
  res.status(200).json(existing);
});

savedRouter.delete("/:id", async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const [saved] = await db
    .delete(savedEntriesTable)
    .where(eq(savedEntriesTable.id, id))
    .returning();
  if (!saved) {
    res.status(404).json({ error: SAVED_NOT_FOUND });
    return;
  }
  res.status(204).end();
});
