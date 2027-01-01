import { useMutation } from "@tanstack/react-query";
import { CREATE_CATEGORY_KEY } from "./consts";
import type { CategoryCreate, CategoryDetails } from "./types";

export const useCreateCategory = () =>
  useMutation<CategoryDetails, Error, CategoryCreate>({
    mutationKey: CREATE_CATEGORY_KEY,
  });
