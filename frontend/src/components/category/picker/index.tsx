"use client";

import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import type { Category } from "@services/entries/types";
import { pickVars } from "@utils/helpers/categoryVars";
import { cn } from "@utils/helpers/cn";
import { RadioGroup } from "radix-ui";
import type { CSSProperties } from "react";
import type { CategoryPickerProps } from "./types";

export const CategoryPicker = ({
  value,
  onValueChange,
  categories,
  className,
  ...props
}: CategoryPickerProps) => {
  const { name, icon } = useCategoryInfo();

  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(next) => onValueChange(next as Category)}
      className={cn("grid grid-cols-3 gap-2", className)}
      {...props}
    >
      {categories.map((category) => {
        const Icon = icon(category);
        return (
          <RadioGroup.Item
            key={category}
            value={category}
            style={
              {
                "--tile": `var(--cat-${category})`,
                ...pickVars(category),
              } as CSSProperties
            }
            className="group/tile flex h-18 flex-col items-center justify-center gap-1.25 rounded-tile bg-card text-note leading-4.5 font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 transition-colors duration-300 data-[state=checked]:bg-pick data-[state=checked]:text-pick-foreground"
          >
            <Icon
              aria-hidden
              size={20}
              className="text-(--tile) group-data-[state=checked]/tile:text-pick-foreground"
            />
            {name(category)}
          </RadioGroup.Item>
        );
      })}
    </RadioGroup.Root>
  );
};
