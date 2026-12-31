import { useMutation } from "@tanstack/react-query";
import { DELETE_SAVED_KEY } from "./consts";

export const useDeleteSaved = () =>
  useMutation<void, Error, string>({ mutationKey: DELETE_SAVED_KEY });
