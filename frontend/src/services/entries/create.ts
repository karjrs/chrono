import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { ENTRIES_KEY } from "./consts";
import type { Entry, EntryInput } from "./types";

export const useCreateEntry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (input: EntryInput) =>
      api<Entry>("/entries", { method: "POST", body: JSON.stringify(input) }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [ENTRIES_KEY] }),
  });
};
