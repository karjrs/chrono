"use client";

import { CATEGORIES } from "@services/entries/consts";
import type { Category } from "@services/entries/types";
import { cn } from "@utils/helpers/cn";
import { useTranslations } from "next-intl";
import { RadioGroup } from "radix-ui";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "../consts";
import type { CategoryPickerProps } from "./types";

// design/WyborKategorii.dc.html: one choice of six tiles, so a radio group.
export const CategoryPicker = ({
  value,
  onValueChange,
  className,
  ...props
}: CategoryPickerProps) => {
  const t = useTranslations("common.categories");

  return (
    <RadioGroup.Root
      value={value}
      onValueChange={(next) => onValueChange(next as Category)}
      className={cn("grid grid-cols-3 gap-2", className)}
      {...props}
    >
      {CATEGORIES.map((category) => {
        const Icon = CATEGORY_ICONS[category];
        return (
          <RadioGroup.Item
            key={category}
            value={category}
            className="group/tile flex h-[72px] flex-col items-center justify-center gap-[5px] rounded-[20px] bg-card text-[13px] leading-[18px] font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 data-[state=checked]:bg-sel data-[state=checked]:text-sel-foreground"
          >
            <Icon
              aria-hidden
              size={20}
              className={cn(
                CATEGORY_COLORS[category].text,
                "group-data-[state=checked]/tile:text-sel-foreground",
              )}
            />
            {t(category)}
          </RadioGroup.Item>
        );
      })}
    </RadioGroup.Root>
  );
};
