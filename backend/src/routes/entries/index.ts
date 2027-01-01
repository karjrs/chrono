import { db } from "@db/index.js";
import { entriesTable } from "@db/schema.js";
import { loadCategoryIds } from "@routes/categories/index.js";
import { ENTRY_NOT_FOUND } from "@utils/consts/errors/index.js";
import { and, asc, between, eq, isNull } from "drizzle-orm";
import { Router } from "express";
import {
  createEntrySchema,
  idSchema,
  rangeSchema,
  updateEntrySchema,
  withSpan,
} from "./schemas.js";

export const entriesRouter = Router();

entriesRouter.get("/", async (req, res) => {
  const { from, to } = rangeSchema.parse(req.query);
  const entries = await db
    .select()
    .from(entriesTable)
    .where(
      and(between(entriesTable.date, from, to), isNull(entriesTable.deletedAt)),
    )
    .orderBy(asc(entriesTable.date), asc(entriesTable.createdAt));
  res.json(entries);
});

entriesRouter.post("/", async (req, res) => {
  const input = withSpan(createEntrySchema(await loadCategoryIds())).parse(
    req.body,
  );
  const [created] = await db
    .insert(entriesTable)
    .values(input)
    .onConflictDoNothing({ target: entriesTable.id })
    .returning();
  if (created) {
    res.status(201).json(created);
    return;
  }
  // A queued request sent again after the first one got through: no duplicate.
  // A deleted one comes back: that is Undo.
  const [existing] = await db
    .update(entriesTable)
    .set({ deletedAt: null })
    .where(eq(entriesTable.id, input.id ?? ""))
    .returning();
  res.status(200).json(existing);
});

entriesRouter.patch("/:id", async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const [entry] = await db
    .update(entriesTable)
    .set(updateEntrySchema(await loadCategoryIds()).parse(req.body))
    .where(and(eq(entriesTable.id, id), isNull(entriesTable.deletedAt)))
    .returning();
  if (!entry) {
    res.status(404).json({ error: ENTRY_NOT_FOUND });
    return;
  }
  res.json(entry);
});

entriesRouter.delete("/", async (_req, res) => {
  await db.delete(entriesTable);
  res.status(204).end();
});

entriesRouter.delete("/:id", async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const [entry] = await db
    .update(entriesTable)
    .set({ deletedAt: new Date() })
    .where(and(eq(entriesTable.id, id), isNull(entriesTable.deletedAt)))
    .returning();
  if (!entry) {
    res.status(404).json({ error: ENTRY_NOT_FOUND });
    return;
  }
  res.status(204).end();
});
