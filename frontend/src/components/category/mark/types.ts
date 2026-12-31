import type { Category } from "@services/entries/types";

export type CategoryMarkProps = {
  category: Category;
  size?: number;
  solid?: boolean;
  className?: string;
};
