import type { Category } from "@services/entries/types";

export type CategoryMarkProps = {
  category: Category;
  // Box size in px.
  size?: number;
  // Round, filled with the category colour; otherwise a soft rounded square.
  solid?: boolean;
  className?: string;
};
