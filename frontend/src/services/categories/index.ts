import { useQuery } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { CATEGORIES_KEY } from "./consts";
import type { CategoryDetails } from "./types";

export const useCategories = () =>
  useQuery({
    queryKey: [CATEGORIES_KEY],
    queryFn: () => api<CategoryDetails[]>("/categories"),
  });
