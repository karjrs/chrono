import type { Category } from "@services/entries/types";

// Closed, a new category, or the one edited.
export type CategorySheetState =
  { open: false } | { open: true; category?: Category };

export type CategorySheetProps = {
  state: CategorySheetState;
  onClose: () => void;
  // After a new one is added (Routines gives it to the routine).
  onAdded?: (category: Category, name: string) => void;
};
