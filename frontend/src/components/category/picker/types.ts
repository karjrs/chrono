import type { Category } from "@services/entries/types";
import type { RadioGroup } from "radix-ui";
import type { ComponentProps } from "react";

export type CategoryPickerProps = Omit<
  ComponentProps<typeof RadioGroup.Root>,
  "value" | "onValueChange"
> & {
  value: Category;
  onValueChange: (category: Category) => void;
  categories?: readonly Category[];
};
