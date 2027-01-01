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

export type CategoryLook = Pick<CategoryDetails, "name" | "icon" | "color">;

// A new category comes with its plan from `from` on.
export type CategoryCreate = CategoryLook & {
  id: Category;
  name: string;
  minutes: number;
  days: number[];
  from: string;
  entryType: "duration" | "span";
};

export type CategoryUpdate = Partial<CategoryLook> & { id: Category };

// Without `move` its entries and routines go with it.
export type CategoryDelete = { id: Category; move?: Category };
