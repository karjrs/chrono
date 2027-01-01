import type { Category } from "@services/entries/types";

export type BottomNavProps = {
  onAdd: () => void;
  // The History opens with this category picked (from its preview).
  historyCategory?: Category;
};
