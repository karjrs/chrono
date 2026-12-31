import type { z } from "zod";
import type { schema } from "./schema";

export type EntryFormValues = z.infer<typeof schema>;
