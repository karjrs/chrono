import { useMutation } from "@tanstack/react-query";
import { DELETE_ENTRY_KEY } from "./consts";

// Options in ./defaults.
export const useDeleteEntry = () =>
  useMutation<void, Error, string>({ mutationKey: DELETE_ENTRY_KEY });
