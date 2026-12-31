import type { QueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { mergeSettings } from "@utils/helpers/mergeSettings";
import { SETTINGS_KEY, UPDATE_SETTINGS_KEY } from "./consts";
import type { Settings, SettingsChanges } from "./types";

// Optimistic: the screen changes at once, so quick taps on + build on each
// other, offline too; changes reach the server one at a time, in order.
export const setSettingsMutationDefaults = (queryClient: QueryClient) =>
  queryClient.setMutationDefaults(UPDATE_SETTINGS_KEY, {
    scope: { id: SETTINGS_KEY },
    mutationFn: (changes: SettingsChanges) =>
      api<Settings>("/settings", {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onMutate: async (changes: SettingsChanges) => {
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
      const { previous } = (context ?? {}) as { previous?: Settings };
      if (previous) queryClient.setQueryData([SETTINGS_KEY], previous);
    },
    onSettled: () =>
      queryClient.invalidateQueries({ queryKey: [SETTINGS_KEY] }),
  });
