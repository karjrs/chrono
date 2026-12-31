import { BACKUP_VERSION } from "./consts";
import type { Backup } from "./types";

// A first look at the file on the phone, enough to show its date and count;
// the server checks every field before it replaces anything.
export const readBackup = (text: string): Backup | null => {
  try {
    const backup = JSON.parse(text);
    const ok =
      backup?.version === BACKUP_VERSION &&
      !Number.isNaN(Date.parse(backup.createdAt)) &&
      Array.isArray(backup.entries) &&
      Array.isArray(backup.saved) &&
      typeof backup.settings === "object" &&
      backup.settings !== null;
    return ok ? backup : null;
  } catch {
    return null;
  }
};
