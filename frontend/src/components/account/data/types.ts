import type { Backup } from "@utils/helpers/readBackup/types";

export type AccountDataAsk =
  { type: "restore"; backup: Backup } | { type: "wipe" } | null;
