import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { mergeSettings } from "@utils/helpers/mergeSettings";
import { SETTINGS_KEY } from "./consts";
import type { Settings, SettingsChanges } from "./types";

// Optimistic: the screen changes at once, so quick taps on + build on each
// other instead of all starting from the same stale value.
export const useUpdateSettings = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (changes: SettingsChanges) =>
      api<Settings>("/settings", {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onMutate: async (changes) => {
      await queryClient.cancelQueries({ queryKey: [SETTINGS_KEY] });
      const previous = queryClient.getQueryData<Settings>([SETTINGS_KEY]);
      if (previous) {
        queryClient.setQueryData(
          [SETTINGS_KEY],
          mergeSettings(previous, changes),
        );
      }
      return { previous };
    },
    onError: (_error, _changes, context) => {
      if (context?.previous) {
        queryClient.setQueryData([SETTINGS_KEY], context.previous);
      }
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: [SETTINGS_KEY] }),
  });
};
