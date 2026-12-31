import type { Category } from "@services/entries/types";

// Mirrors backend/src/db/schema.ts. A category on the start has no name until
// renamed: the app shows its translation.
export type CategoryDetails = {
  id: Category;
  name: string | null;
  icon: string;
  color: string;
  createdAt: string;
};
