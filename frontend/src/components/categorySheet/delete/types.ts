import type { Category } from "@services/entries/types";

export type CategorySheetDeleteProps = {
  // Open while set.
  category?: Category;
  onCancel: () => void;
  onDone: () => void;
};
