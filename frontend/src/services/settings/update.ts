import { useMutation } from "@tanstack/react-query";
import { UPDATE_SETTINGS_KEY } from "./consts";
import type { Settings, SettingsChanges } from "./types";

// Options in ./defaults.
export const useUpdateSettings = () =>
  useMutation<Settings, Error, SettingsChanges>({
    mutationKey: UPDATE_SETTINGS_KEY,
  });
