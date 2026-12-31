import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { SETTINGS_KEY } from "./consts";
import type { Settings, SettingsChanges } from "./types";

export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (changes: SettingsChanges) =>
      api<Settings>("/settings", {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onSuccess: () =>
      queryClient.invalidateQueries({ queryKey: [SETTINGS_KEY] }),
  });
};
