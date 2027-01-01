import type { QueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { applyChange } from "./applyChange";
import {
  CREATE_ENTRY_KEY,
  DELETE_ALL_ENTRIES_KEY,
  DELETE_ENTRY_KEY,
  ENTRIES_KEY,
  FIRST_DAY_KEY,
  UPDATE_ENTRY_KEY,
} from "./consts";
import type { Entry, EntryChange, EntryCreate, EntryUpdate } from "./types";

type Snapshot = [readonly unknown[], Entry[] | undefined][];

export const setEntryMutationDefaults = (queryClient: QueryClient) => {
  const optimistic = async (change: EntryChange) => {
    await queryClient.cancelQueries({ queryKey: [ENTRIES_KEY] });
    const snapshot: Snapshot = queryClient.getQueriesData<Entry[]>({
      queryKey: [ENTRIES_KEY],
    });
    const known =
      change.type === "update"
        ? snapshot
            .flatMap(([, list]) => list ?? [])
            .find((entry) => entry.id === change.changes.id)
        : undefined;
    for (const [key, list] of snapshot) {
      const [, from, to] = key as [string, string, string];
      if (list) {
        queryClient.setQueryData(
          key,
          applyChange(list, { from, to }, change, known),
        );
      }
    }
    return { snapshot };
  };
  const shared = {
    scope: { id: ENTRIES_KEY },
    onError: (_error: unknown, _variables: unknown, context: unknown) => {
      for (const [key, list] of (context as { snapshot?: Snapshot } | undefined)
        ?.snapshot ?? []) {
        queryClient.setQueryData(key, list);
      }
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [ENTRIES_KEY] }),
  };

  queryClient.setMutationDefaults(CREATE_ENTRY_KEY, {
    ...shared,
    mutationFn: (entry: EntryCreate) =>
      api<Entry>("/entries", { method: "POST", body: JSON.stringify(entry) }),
    onMutate: (entry: EntryCreate) => {
      // Asks the browser not to clear the saved data under storage pressure.
      navigator.storage?.persist?.().catch(() => {});
      localStorage.removeItem(FIRST_DAY_KEY);
      return optimistic({ type: "create", entry });
    },
  });
  queryClient.setMutationDefaults(UPDATE_ENTRY_KEY, {
    ...shared,
    mutationFn: ({ id, ...changes }: EntryUpdate) =>
      api<Entry>(`/entries/${id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onMutate: (changes: EntryUpdate) => optimistic({ type: "update", changes }),
  });
  queryClient.setMutationDefaults(DELETE_ENTRY_KEY, {
    ...shared,
    mutationFn: (id: string) =>
      api<void>(`/entries/${id}`, { method: "DELETE" }),
    onMutate: (id: string) => optimistic({ type: "delete", id }),
  });
  queryClient.setMutationDefaults(DELETE_ALL_ENTRIES_KEY, {
    ...shared,
    mutationFn: () => api<void>("/entries", { method: "DELETE" }),
    onMutate: () => optimistic({ type: "deleteAll" }),
  });
};
