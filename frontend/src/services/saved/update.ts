import { useMutation } from "@tanstack/react-query";
import { UPDATE_SAVED_KEY } from "./consts";
import type { Saved, SavedUpdate } from "./types";

export const useUpdateSaved = () =>
  useMutation<Saved, Error, SavedUpdate>({ mutationKey: UPDATE_SAVED_KEY });
