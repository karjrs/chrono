import { db } from "@db/index.js";
import { entriesTable } from "@db/schema.js";
import {
  END_BEFORE_START,
  ENTRY_NOT_FOUND,
} from "@utils/consts/errors/index.js";
import { and, asc, eq, gt, isNull, lt, or } from "drizzle-orm";
import { Router } from "express";
import {
  createEntrySchema,
  idSchema,
  rangeSchema,
  updateEntrySchema,
} from "./schemas.js";

export const entriesRouter = Router();

// Entries overlapping [from, to), running ones included.
entriesRouter.get("/", async (req, res) => {
  const { from, to } = rangeSchema.parse(req.query);
  const entries = await db
    .select()
    .from(entriesTable)
    .where(
      and(
        lt(entriesTable.startedAt, to),
        or(isNull(entriesTable.endedAt), gt(entriesTable.endedAt, from)),
      ),
    )
    .orderBy(asc(entriesTable.startedAt));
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
  const changes = updateEntrySchema.parse(req.body);
  const [current] = await db
    .select()
    .from(entriesTable)
    .where(eq(entriesTable.id, id));
  if (!current) {
    res.status(404).json({ error: ENTRY_NOT_FOUND });
    return;
  }
  // Re-check the order against stored values when only one side changes.
  const startedAt = changes.startedAt ?? current.startedAt;
  const endedAt =
    changes.endedAt === undefined ? current.endedAt : changes.endedAt;
  if (endedAt && endedAt <= startedAt) {
    res.status(400).json({ errors: { endedAt: [END_BEFORE_START] } });
    return;
  }
  const [entry] = await db
    .update(entriesTable)
    .set(changes)
    .where(eq(entriesTable.id, id))
    .returning();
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
