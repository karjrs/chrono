import type { Category } from "@services/entries/types";
import { useQuery } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { CATEGORIES_KEY } from "./consts";

export const useCategoryCount = (id: Category | undefined) =>
  useQuery({
    queryKey: [CATEGORIES_KEY, id, "count"],
    queryFn: () => api<{ entries: number }>(`/categories/${id}/count`),
    enabled: !!id,
  });
