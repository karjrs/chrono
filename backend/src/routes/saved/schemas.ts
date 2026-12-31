import { entryFields } from "@routes/entries/schemas.js";
import { INVALID_ID } from "@utils/consts/errors/index.js";
import { z } from "zod";

export const createSavedSchema = (categories: string[]) =>
  entryFields(categories)
    .pick({ category: true, name: true, minutes: true })
    .extend({ id: z.uuid(INVALID_ID).optional() });
