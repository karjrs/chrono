import { CATEGORY_ICONS } from "@components/category/consts";
import { useTranslations } from "next-intl";
import { RadioGroup } from "radix-ui";
import type { CategorySheetFormIconsProps } from "./types";

export const CategorySheetFormIcons = ({
  value,
  onChange,
  taken,
}: CategorySheetFormIconsProps) => {
  const t = useTranslations("category");

  return (
    <RadioGroup.Root
      aria-label={t("icon")}
      value={value}
      onValueChange={onChange}
      className="grid grid-cols-6 gap-2"
    >
      {Object.entries(CATEGORY_ICONS).map(([icon, Icon]) => {
        const by = icon === value ? undefined : taken[icon];
        const name = t(`icons.${icon}`);
        return (
          <RadioGroup.Item
            key={icon}
            value={icon}
            disabled={!!by}
            aria-label={by ? t("iconTaken", { name, by }) : name}
            className="flex h-12.5 items-center justify-center rounded-tile bg-card text-foreground shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-28 transition-colors duration-300 data-[state=checked]:bg-pick data-[state=checked]:text-pick-foreground"
          >
            <Icon aria-hidden size={22} />
          </RadioGroup.Item>
        );
      })}
    </RadioGroup.Root>
  );
};
