import { useMutation } from "@tanstack/react-query";
import { DELETE_ALL_ENTRIES_KEY } from "./consts";

export const useDeleteAllEntries = () =>
  useMutation<void, Error, void>({ mutationKey: DELETE_ALL_ENTRIES_KEY });
