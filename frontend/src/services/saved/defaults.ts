import type { QueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import {
  CREATE_SAVED_KEY,
  DELETE_SAVED_KEY,
  SAVED_KEY,
  UPDATE_SAVED_KEY,
} from "./consts";
import type { Saved, SavedCreate, SavedUpdate } from "./types";

const byPosition = (list: Saved[]) =>
  [...list].sort(
    (a, b) => a.position - b.position || a.createdAt.localeCompare(b.createdAt),
  );

export const setSavedMutationDefaults = (queryClient: QueryClient) => {
  const optimistic = async (change: (list: Saved[]) => Saved[]) => {
    await queryClient.cancelQueries({ queryKey: [SAVED_KEY] });
    const previous = queryClient.getQueryData<Saved[]>([SAVED_KEY]);
    if (previous) {
      queryClient.setQueryData([SAVED_KEY], byPosition(change(previous)));
    }
    return { previous };
  };
  const shared = {
    scope: { id: SAVED_KEY },
    onError: (_error: unknown, _variables: unknown, context: unknown) => {
      const { previous } = (context ?? {}) as { previous?: Saved[] };
      if (previous) queryClient.setQueryData([SAVED_KEY], previous);
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: [SAVED_KEY] }),
  };

  queryClient.setMutationDefaults(CREATE_SAVED_KEY, {
    ...shared,
    mutationFn: (saved: SavedCreate) =>
      api<Saved>("/saved", { method: "POST", body: JSON.stringify(saved) }),
    onMutate: (saved: SavedCreate) =>
      optimistic((list) => [
        ...list,
        {
          position: Math.max(-1, ...list.map((other) => other.position)) + 1,
          ...saved,
          createdAt: new Date().toISOString(),
        },
      ]),
  });
  queryClient.setMutationDefaults(UPDATE_SAVED_KEY, {
    ...shared,
    mutationFn: ({ id, ...changes }: SavedUpdate) =>
      api<Saved>(`/saved/${id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onMutate: ({ id, ...changes }: SavedUpdate) =>
      optimistic((list) =>
        list.map((saved) =>
          saved.id === id ? { ...saved, ...changes } : saved,
        ),
      ),
  });
  queryClient.setMutationDefaults(DELETE_SAVED_KEY, {
    ...shared,
    mutationFn: (id: string) => api<void>(`/saved/${id}`, { method: "DELETE" }),
    onMutate: (id: string) =>
      optimistic((list) => list.filter((saved) => saved.id !== id)),
  });
};
