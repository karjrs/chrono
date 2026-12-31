import { db } from "@db/index.js";
import { entriesTable } from "@db/schema.js";
import { ENTRY_NOT_FOUND } from "@utils/consts/errors/index.js";
import { asc, between, eq } from "drizzle-orm";
import { Router } from "express";
import {
  createEntrySchema,
  idSchema,
  rangeSchema,
  updateEntrySchema,
} from "./schemas.js";

export const entriesRouter = Router();

// Entries of the days from `from` to `to`, both included.
entriesRouter.get("/", async (req, res) => {
  const { from, to } = rangeSchema.parse(req.query);
  const entries = await db
    .select()
    .from(entriesTable)
    .where(between(entriesTable.date, from, to))
    .orderBy(asc(entriesTable.date), asc(entriesTable.createdAt));
  res.json(entries);
});

entriesRouter.post("/", async (req, res) => {
  const [entry] = await db
    .insert(entriesTable)
    .values(createEntrySchema.parse(req.body))
    .returning();
  res.status(201).json(entry);
});

entriesRouter.patch("/:id", async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const [entry] = await db
    .update(entriesTable)
    .set(updateEntrySchema.parse(req.body))
    .where(eq(entriesTable.id, id))
    .returning();
  if (!entry) {
    res.status(404).json({ error: ENTRY_NOT_FOUND });
    return;
  }
  res.json(entry);
});

entriesRouter.delete("/:id", async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const [entry] = await db
    .delete(entriesTable)
    .where(eq(entriesTable.id, id))
    .returning();
  if (!entry) {
    res.status(404).json({ error: ENTRY_NOT_FOUND });
    return;
  }
  res.status(204).end();
});
