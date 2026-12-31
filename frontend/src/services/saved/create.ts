import { useMutation } from "@tanstack/react-query";
import { CREATE_SAVED_KEY } from "./consts";
import type { Saved, SavedCreate } from "./types";

export const useCreateSaved = () =>
  useMutation<Saved, Error, SavedCreate>({ mutationKey: CREATE_SAVED_KEY });
