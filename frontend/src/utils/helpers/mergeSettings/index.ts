import type { Settings, SettingsChanges } from "@services/settings/types";

// What the backend's PATCH /api/settings stores: changes over the current
// settings, planMinutes and daysPerWeek merged per category.
export const mergeSettings = (
  current: Settings,
  changes: SettingsChanges,
): Settings => ({
  ...current,
  ...changes,
  planMinutes: { ...current.planMinutes, ...changes.planMinutes },
  daysPerWeek: { ...current.daysPerWeek, ...changes.daysPerWeek },
});
