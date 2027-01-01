import type { Saved } from "@services/saved/types";

export type EntrySheetRoutinesProps = {
  items: Saved[];
  // Off when they all share the one category.
  names: boolean;
  date: string;
  // Empty when the entry goes to today.
  day: string;
  onPick: (routine: Saved) => void;
  onNew: () => void;
};
