import { useMutation, useQueryClient } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { ENTRIES_KEY } from "./consts";

export const useDeleteEntry = () => {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (id: string) =>
      api<void>(`/entries/${id}`, { method: "DELETE" }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: [ENTRIES_KEY] }),
  });
};
