import { randomUUID } from "node:crypto";
import { db } from "@db/index.js";
import {
  categoriesTable,
  entriesTable,
  plansTable,
  savedEntriesTable,
  settingsTable,
} from "@db/schema.js";
import { loadSettings } from "@routes/settings/index.js";
import { MAX_CATEGORIES } from "@utils/consts/categories/index.js";
import {
  CATEGORIES_FULL,
  CATEGORY_NOT_FOUND,
  COLOR_TAKEN,
  ICON_TAKEN,
  LAST_CATEGORY,
  NAME_TAKEN,
} from "@utils/consts/errors/index.js";
import type { Settings } from "@utils/consts/settings/index.js";
import { and, asc, count, eq, isNull } from "drizzle-orm";
import { type Response, Router } from "express";
import {
  categoryIdSchema,
  createCategorySchema,
  deleteCategorySchema,
  updateCategorySchema,
} from "./schemas.js";

export const categoriesRouter = Router();

// The big clock draws arcs in this order.
const loadCategories = () =>
  db.select().from(categoriesTable).orderBy(asc(categoriesTable.createdAt));

export const loadCategoryIds = async () =>
  (await loadCategories()).map((category) => category.id);

type Look = { name?: string; icon?: string; color?: string };

// Name (any case), colour and icon are each one category's. shortcut: the
// six on the start have no stored name, so only the phone checks their
// translated ones; check here too once names are stored.
const takenBy = async (look: Look, id?: string) => {
  const others = (await loadCategories()).filter((other) => other.id !== id);
  const errors: Record<string, string[]> = {};
  if (
    look.name &&
    others.some(
      (other) => other.name?.toLowerCase() === look.name?.toLowerCase(),
    )
  )
    errors.name = [NAME_TAKEN];
  if (look.color && others.some((other) => other.color === look.color))
    errors.color = [COLOR_TAKEN];
  if (look.icon && others.some((other) => other.icon === look.icon))
    errors.icon = [ICON_TAKEN];
  return Object.keys(errors).length ? errors : undefined;
};

const saveSettings = (
  tx: Parameters<Parameters<typeof db.transaction>[0]>[0],
  settings: Settings,
) =>
  tx
    .insert(settingsTable)
    .values(settings)
    .onConflictDoUpdate({ target: settingsTable.id, set: settings });

const notFound = (res: Response) =>
  res.status(404).json({ error: CATEGORY_NOT_FOUND });

categoriesRouter.get("/", async (_req, res) => {
  res.json(await loadCategories());
});

// How many entries a delete would touch.
categoriesRouter.get("/:id/count", async (req, res) => {
  const { id } = categoryIdSchema.parse(req.params);
  const [{ entries }] = await db
    .select({ entries: count() })
    .from(entriesTable)
    .where(and(eq(entriesTable.category, id), isNull(entriesTable.deletedAt)));
  res.json({ entries });
});

// Goes to the end of the priorities, with its plan, in one transaction.
categoriesRouter.post("/", async (req, res) => {
  const { minutes, days, from, entryType, ...category } =
    createCategorySchema.parse(req.body);
  const categories = await loadCategories();
  // A repeat of a create whose answer was lost.
  const repeat = categories.find((other) => other.id === category.id);
  if (repeat) {
    res.status(201).json(repeat);
    return;
  }
  if (categories.length >= MAX_CATEGORIES) {
    res.status(400).json({ error: CATEGORIES_FULL });
    return;
  }
  const errors = await takenBy(category);
  if (errors) {
    res.status(400).json({ errors });
    return;
  }
  const settings = await loadSettings();
  const created = await db.transaction(async (tx) => {
    const [row] = await tx
      .insert(categoriesTable)
      .values({ ...category, id: category.id ?? randomUUID() })
      .returning();
    await tx
      .insert(plansTable)
      .values({ category: row.id, from, minutes, days });
    await saveSettings(tx, {
      ...settings,
      order: [...settings.order, row.id],
      entryType: { ...settings.entryType, [row.id]: entryType },
    });
    return row;
  });
  res.status(201).json(created);
});

categoriesRouter.patch("/:id", async (req, res) => {
  const { id } = categoryIdSchema.parse(req.params);
  const changes = updateCategorySchema.parse(req.body);
  const errors = await takenBy(changes, id);
  if (errors) {
    res.status(400).json({ errors });
    return;
  }
  const [updated] = await db
    .update(categoriesTable)
    .set(changes)
    .where(eq(categoriesTable.id, id))
    .returning();
  if (!updated) {
    notFound(res);
    return;
  }
  res.json(updated);
});

// Its entries and routines move to `move`, or go with it.
categoriesRouter.delete("/:id", async (req, res) => {
  const { id } = categoryIdSchema.parse(req.params);
  const { move } = deleteCategorySchema.parse(req.query);
  const ids = await loadCategoryIds();
  if (!ids.includes(id) || (move && (move === id || !ids.includes(move)))) {
    notFound(res);
    return;
  }
  const settings = await loadSettings();
  const visible = settings.order.filter(
    (other) => !settings.hidden.includes(other),
  );
  if (visible.length === 1 && visible[0] === id) {
    res.status(400).json({ error: LAST_CATEGORY });
    return;
  }
  await db.transaction(async (tx) => {
    if (move) {
      await tx
        .update(entriesTable)
        .set({ category: move })
        .where(eq(entriesTable.category, id));
      await tx
        .update(savedEntriesTable)
        .set({ category: move })
        .where(eq(savedEntriesTable.category, id));
    } else {
      await tx.delete(entriesTable).where(eq(entriesTable.category, id));
      await tx
        .delete(savedEntriesTable)
        .where(eq(savedEntriesTable.category, id));
    }
    await tx.delete(plansTable).where(eq(plansTable.category, id));
    const { [id]: _, ...entryType } = settings.entryType;
    await saveSettings(tx, {
      ...settings,
      order: settings.order.filter((other) => other !== id),
      hidden: settings.hidden.filter((other) => other !== id),
      entryType,
    });
    await tx.delete(categoriesTable).where(eq(categoriesTable.id, id));
  });
  res.status(204).end();
});
