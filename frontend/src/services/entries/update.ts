import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { ENTRIES_KEY } from "./consts";
import type { Entry, EntryInput } from "./types";

export const useUpdateEntry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: ({ id, ...changes }: Partial<EntryInput> & { id: string }) =>
      api<Entry>(`/entries/${id}`, {
        method: "PATCH",
        body: JSON.stringify(changes),
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [ENTRIES_KEY] }),
  });
};
