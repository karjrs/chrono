import type { Settings, SettingsChanges } from "@services/settings/types";

export const mergeSettings = (
  current: Settings,
  changes: SettingsChanges,
): Settings => ({
  ...current,
  ...changes,
  planMinutes: { ...current.planMinutes, ...changes.planMinutes },
  daysPerWeek: { ...current.daysPerWeek, ...changes.daysPerWeek },
});
