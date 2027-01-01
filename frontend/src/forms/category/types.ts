import type { z } from "zod";
import type { schema } from "./schema";

export type CategoryFormValues = z.infer<typeof schema>;
