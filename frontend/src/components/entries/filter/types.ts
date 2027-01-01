import type { Category } from "@services/entries/types";

export type EntriesFilterProps = {
  // In the order the pills stand in when not picked.
  categories: Category[];
  picked: Category[];
  onChange: (picked: Category[]) => void;
};
