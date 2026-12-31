import { createEntrySchema } from "@routes/entries/schemas.js";
import { createSavedSchema } from "@routes/saved/schemas.js";
import { settingsSchema } from "@routes/settings/schemas.js";
import { BACKUP_INVALID, INVALID_DATE } from "@utils/consts/errors/index.js";
import { z } from "zod";
import { BACKUP_VERSION } from "./consts.js";

const uniqueIds = (items: { id: string }[]) =>
  new Set(items.map((item) => item.id)).size === items.length;

const createdAt = z.iso
  .datetime({ offset: true, error: INVALID_DATE })
  .transform((value) => new Date(value));

export const backupSchema = (categories: string[]) =>
  z.object(
    {
      version: z.literal(BACKUP_VERSION, BACKUP_INVALID),
      entries: z
        .array(
          createEntrySchema(categories)
            .required({ id: true })
            .extend({ createdAt, updatedAt: createdAt }),
          BACKUP_INVALID,
        )
        .refine(uniqueIds, BACKUP_INVALID),
      saved: z
        .array(
          createSavedSchema(categories)
            .required({ id: true })
            .extend({ createdAt }),
          BACKUP_INVALID,
        )
        .refine(uniqueIds, BACKUP_INVALID),
      settings: settingsSchema(categories),
    },
    BACKUP_INVALID,
  );
