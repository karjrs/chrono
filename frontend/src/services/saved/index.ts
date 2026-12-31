import { useQuery } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { SAVED_KEY } from "./consts";
import type { Saved } from "./types";

export const useSaved = () =>
  useQuery({ queryKey: [SAVED_KEY], queryFn: () => api<Saved[]>("/saved") });
