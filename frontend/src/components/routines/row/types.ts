import type { Saved } from "@services/saved/types";

export type RoutinesRowProps = {
  routine: Saved;
  first: boolean;
  last: boolean;
  onUp: () => void;
  onDown: () => void;
  onEdit: () => void;
  onAdd: () => void;
  onCategory: () => void;
};
