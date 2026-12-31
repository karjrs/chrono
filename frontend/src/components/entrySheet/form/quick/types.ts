import type { Saved } from "@services/saved/types";

export type EntrySheetFormQuickProps = {
  items: Saved[];
  onPick: (saved: Saved) => void;
};
