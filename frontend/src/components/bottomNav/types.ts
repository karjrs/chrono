import type { Category } from "@services/entries/types";

export type BottomNavProps = {
  onAdd: () => void;
  // The screen shows one category: the plus adds to it, in its colour, and
  // another screen's History tab opens with it picked.
  category?: Category;
};
