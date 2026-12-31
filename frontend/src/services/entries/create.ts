import { useMutation } from "@tanstack/react-query";
import { CREATE_ENTRY_KEY } from "./consts";
import type { Entry, EntryCreate } from "./types";

// Options in ./defaults.
export const useCreateEntry = () =>
  useMutation<Entry, Error, EntryCreate>({ mutationKey: CREATE_ENTRY_KEY });
