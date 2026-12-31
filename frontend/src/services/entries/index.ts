import { useQuery } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { ENTRIES_KEY } from "./consts";
import type { Entry, EntryRange } from "./types";

export const useEntries = ({ from, to }: EntryRange, enabled = true) =>
  useQuery({
    enabled,
    queryKey: [ENTRIES_KEY, from, to],
    queryFn: () =>
      api<Entry[]>(`/entries?${new URLSearchParams({ from, to })}`),
  });
