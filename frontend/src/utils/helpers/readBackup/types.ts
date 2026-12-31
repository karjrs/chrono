import type { Entry } from "@services/entries/types";
import type { Saved } from "@services/saved/types";
import type { Settings } from "@services/settings/types";

// GET /api/backup, mirrors backend/src/routes/backup.
export type Backup = {
  version: number;
  createdAt: string;
  entries: Entry[];
  saved: Saved[];
  settings: Settings;
};
