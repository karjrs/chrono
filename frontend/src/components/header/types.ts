import type { Category } from "@services/entries/types";

export type HeaderProps = {
  title?: string;
  back?: {
    label: string;
    onClick: () => void;
    ring?: { ids: Category[]; minutes: number[]; cap: number };
  };
  // A screen with the landscape: the header holds a copy of its sky.
  sky?: boolean;
};
