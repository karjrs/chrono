import type { QueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { SETTINGS_KEY } from "../settings/consts";
import {
  CATEGORIES_KEY,
  CREATE_CATEGORY_KEY,
  DELETE_CATEGORY_KEY,
  UPDATE_CATEGORY_KEY,
} from "./consts";
import type {
  CategoryCreate,
  CategoryDelete,
  CategoryDetails,
  CategoryUpdate,
} from "./types";

// No optimistic update: the form waits for the answer to show taken names.
// A category also touches the settings, plans, entries and routines, so
// everything is refetched. It shares the settings' queue: the server rewrites
// the settings row, so a queued settings change must not run alongside.
export const setCategoryMutationDefaults = (queryClient: QueryClient) => {
  const shared = {
    scope: { id: SETTINGS_KEY },
    onSettled: () => queryClient.invalidateQueries(),
  };

  queryClient.setMutationDefaults(CREATE_CATEGORY_KEY, {
    ...shared,
    mutationFn: (category: CategoryCreate) =>
      api<CategoryDetails>("/categories", {
        method: "POST",
        body: JSON.stringify(category),
      }),
  });
  queryClient.setMutationDefaults(UPDATE_CATEGORY_KEY, {
    ...shared,
    mutationFn: ({ id, ...changes }: CategoryUpdate) =>
      api<CategoryDetails>(`/categories/${id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
  });
  queryClient.setMutationDefaults(DELETE_CATEGORY_KEY, {
    ...shared,
    mutationFn: ({ id, move }: CategoryDelete) =>
      api<void>(
        `/categories/${id}${move ? `?move=${encodeURIComponent(move)}` : ""}`,
        { method: "DELETE" },
      ),
  });
};
