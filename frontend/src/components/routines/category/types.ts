import type { Category } from "@services/entries/types";
import type { Saved } from "@services/saved/types";

export type RoutinesCategoryProps = {
  // Open while set.
  routine?: Saved;
  onClose: () => void;
  onPick: (category: Category) => void;
  onEdit: (category: Category) => void;
  onNew: () => void;
};
