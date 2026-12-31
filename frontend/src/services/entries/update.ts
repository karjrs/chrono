import { useMutation } from "@tanstack/react-query";
import { UPDATE_ENTRY_KEY } from "./consts";
import type { Entry, EntryUpdate } from "./types";

// Options in ./defaults.
export const useUpdateEntry = () =>
  useMutation<Entry, Error, EntryUpdate>({ mutationKey: UPDATE_ENTRY_KEY });
