import { useMutation } from "@tanstack/react-query";
import { UPDATE_CATEGORY_KEY } from "./consts";
import type { CategoryDetails, CategoryUpdate } from "./types";

export const useUpdateCategory = () =>
  useMutation<CategoryDetails, Error, CategoryUpdate>({
    mutationKey: UPDATE_CATEGORY_KEY,
  });
