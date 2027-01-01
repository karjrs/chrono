import { db } from "@db/index.js";
import { entriesTable, savedEntriesTable } from "@db/schema.js";
import { loadCategoryIds } from "@routes/categories/index.js";
import { idSchema, withSpan } from "@routes/entries/schemas.js";
import { SAVED_NOT_FOUND } from "@utils/consts/errors/index.js";
import { asc, eq, isNotNull, max } from "drizzle-orm";
import { Router } from "express";
import { createSavedSchema, fillSchema, updateSavedSchema } from "./schemas.js";

export const savedRouter = Router();

savedRouter.get("/", async (_req, res) => {
  res.json(
    await db
      .select()
      .from(savedEntriesTable)
      .orderBy(
        asc(savedEntriesTable.position),
        asc(savedEntriesTable.createdAt),
      ),
  );
});

savedRouter.post("/", async (req, res) => {
  const input = withSpan(createSavedSchema(await loadCategoryIds())).parse(
    req.body,
  );
  const [{ last }] = await db
    .select({ last: max(savedEntriesTable.position) })
    .from(savedEntriesTable);
  const [created] = await db
    .insert(savedEntriesTable)
    .values({ ...input, position: input.position ?? (last ?? -1) + 1 })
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

const nextDay = (day: string) => {
  const date = new Date(`${day}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + 1);
  return date.toISOString().slice(0, 10);
};
const weekdayOf = (day: string) =>
  ((new Date(`${day}T00:00:00Z`).getUTCDay() + 6) % 7) + 1;

// Adds what the automatic routines owe, from the day after `doneTo` up to the
// phone's today. The (savedId, date) index, deleted entries included, keeps a
// day from being added twice or a deleted entry from coming back.
savedRouter.post("/fill", async (req, res) => {
  const { today, minute } = fillSchema.parse(req.body);
  const added = await db.transaction(async (tx) => {
    const routines = await tx
      .select()
      .from(savedEntriesTable)
      .where(isNotNull(savedEntriesTable.auto));
    let count = 0;
    for (const routine of routines) {
      if (!routine.auto) continue;
      const { days, since, doneTo } = routine.auto;
      let last = doneTo;
      let day = nextDay(doneTo);
      if (day < since) day = since;
      for (; day <= today; day = nextDay(day)) {
        // A from–to routine waits for its end; one with a length goes in at
        // the start of the day.
        if (day === today && routine.to != null && minute < routine.to) break;
        if (days.includes(weekdayOf(day))) {
          const rows = await tx
            .insert(entriesTable)
            .values({
              date: day,
              category: routine.category,
              name: routine.name,
              minutes: routine.minutes,
              from: routine.from,
              to: routine.to,
              savedId: routine.id,
            })
            .onConflictDoNothing()
            .returning({ id: entriesTable.id });
          count += rows.length;
        }
        last = day;
      }
      if (last !== doneTo) {
        await tx
          .update(savedEntriesTable)
          .set({ auto: { ...routine.auto, doneTo: last } })
          .where(eq(savedEntriesTable.id, routine.id));
      }
    }
    return count;
  });
  res.json({ added });
});

savedRouter.patch("/:id", async (req, res) => {
  const { id } = idSchema.parse(req.params);
  const changes = updateSavedSchema(await loadCategoryIds()).parse(req.body);
  const [saved] = await db
    .update(savedEntriesTable)
    .set(changes)
    .where(eq(savedEntriesTable.id, id))
    .returning();
  if (!saved) {
    res.status(404).json({ error: SAVED_NOT_FOUND });
    return;
  }
  res.json(saved);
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
