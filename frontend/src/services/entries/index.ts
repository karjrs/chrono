import { useQuery } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import type { DayRange } from "@utils/helpers/dayRange";
import { ENTRIES_KEY } from "./consts";
import type { Entry } from "./types";

export const useEntries = ({ from, to }: DayRange) =>
  useQuery({
    queryKey: [ENTRIES_KEY, from.toISOString(), to.toISOString()],
    queryFn: () =>
      api<Entry[]>(
        `/entries?${new URLSearchParams({ from: from.toISOString(), to: to.toISOString() })}`,
      ),
  });
