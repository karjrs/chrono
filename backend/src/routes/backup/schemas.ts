import { createEntrySchema, withSpan } from "@routes/entries/schemas.js";
import { setPlanSchema } from "@routes/plans/schemas.js";
import { createSavedSchema } from "@routes/saved/schemas.js";
import { settingsSchema } from "@routes/settings/schemas.js";
import { COLORS, ICONS, KINDS } from "@utils/consts/categories/index.js";
import { BACKUP_INVALID, INVALID_DATE } from "@utils/consts/errors/index.js";
import { z } from "zod";
import { BACKUP_VERSION } from "./consts.js";

const uniqueIds = (items: { id: string }[]) =>
  new Set(items.map((item) => item.id)).size === items.length;

const createdAt = z.iso
  .datetime({ offset: true, error: INVALID_DATE })
  .transform((value) => new Date(value));

// Older backups have no categories: the current ones stay.
export const backupCategoriesSchema = z.object({
  categories: z
    .array(
      z.object({
        id: z.string().min(1, BACKUP_INVALID),
        name: z.string().trim().min(1).max(14).nullable(),
        icon: z.enum(ICONS, BACKUP_INVALID),
        color: z.enum(COLORS, BACKUP_INVALID),
        kind: z.enum(KINDS, BACKUP_INVALID).default("other"),
        createdAt,
      }),
      BACKUP_INVALID,
    )
    .min(1, BACKUP_INVALID)
    .refine(uniqueIds, BACKUP_INVALID)
    .optional(),
});

export const backupSchema = (categories: string[]) =>
  z.object(
    {
      version: z.literal(BACKUP_VERSION, BACKUP_INVALID),
      entries: z
        .array(
          withSpan(
            createEntrySchema(categories)
              .required({ id: true })
              .extend({ createdAt, updatedAt: createdAt }),
          ),
          BACKUP_INVALID,
        )
        .refine(uniqueIds, BACKUP_INVALID),
      saved: z
        .array(
          withSpan(
            createSavedSchema(categories)
              .required({ id: true })
              .extend({ createdAt }),
          ),
          BACKUP_INVALID,
        )
        .refine(uniqueIds, BACKUP_INVALID),
      // Older backups lack the newer settings.
      settings: settingsSchema(categories).extend({
        calendarRings:
          settingsSchema(categories).shape.calendarRings.default("categories"),
        historyPercent:
          settingsSchema(categories).shape.historyPercent.default(false),
        timeFormat:
          settingsSchema(categories).shape.timeFormat.default("short"),
        background: settingsSchema(categories).shape.background.default({
          hills: true,
          clouds: true,
          stars: true,
          glow: true,
        }),
        numbers: settingsSchema(categories).shape.numbers.default({
          show: true,
          slots: ["plan", "goals", "end"],
        }),
      }),
      // Older backups have no plans: the current ones stay.
      plans: z
        .array(setPlanSchema(categories), BACKUP_INVALID)
        .refine(
          (plans) =>
            new Set(plans.map((plan) => `${plan.category} ${plan.from}`))
              .size === plans.length,
          BACKUP_INVALID,
        )
        .optional(),
    },
    BACKUP_INVALID,
  );
