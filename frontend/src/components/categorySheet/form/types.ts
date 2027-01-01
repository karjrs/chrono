import type { Category } from "@services/entries/types";

export type CategorySheetFormProps = {
  // The edited one; none = a new one.
  category?: Category;
  onDone: (category: Category, name: string, added: boolean) => void;
  onDelete: () => void;
};
