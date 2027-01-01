import type { Category } from "@services/entries/types";

export type CategoryMarkProps = {
  category: Category;
  // An icon name, before the category has it (the form's preview).
  icon?: string;
  size?: number;
  solid?: boolean;
  className?: string;
};
