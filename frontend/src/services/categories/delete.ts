import { useMutation } from "@tanstack/react-query";
import { DELETE_CATEGORY_KEY } from "./consts";
import type { CategoryDelete } from "./types";

export const useDeleteCategory = () =>
  useMutation<void, Error, CategoryDelete>({
    mutationKey: DELETE_CATEGORY_KEY,
  });
