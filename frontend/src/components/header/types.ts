import type { Category } from "@services/entries/types";

export type HeaderProps = {
  title?: string;
  back?: {
    label: string;
    onClick: () => void;
    ring?: { ids: Category[]; minutes: number[]; cap: number };
  };
  tone?: Category;
};
