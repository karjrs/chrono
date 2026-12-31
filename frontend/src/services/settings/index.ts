import { useQuery } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { SETTINGS_KEY } from "./consts";
import type { Settings } from "./types";

export const useSettings = () =>
  useQuery({
    queryKey: [SETTINGS_KEY],
    queryFn: () => api<Settings>("/settings"),
  });
