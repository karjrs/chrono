import { CATEGORY_COLORS } from "@components/category/consts";
import { Check, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { RadioGroup } from "radix-ui";
import type { CategorySheetFormColorsProps } from "./types";

export const CategorySheetFormColors = ({
  value,
  onChange,
  taken,
}: CategorySheetFormColorsProps) => {
  const t = useTranslations("category");

  return (
    <RadioGroup.Root
      aria-label={t("color")}
      value={value}
      onValueChange={onChange}
      className="grid grid-cols-5 justify-items-center gap-2"
    >
      {CATEGORY_COLORS.map((color) => {
        const by = color === value ? undefined : taken[color];
        const name = t(`colors.${color}`);
        return (
          <RadioGroup.Item
            key={color}
            value={color}
            disabled={!!by}
            aria-label={by ? t("colorTaken", { name, by }) : name}
            className="size-12.5 rounded-full border-2 border-transparent p-1 outline-none focus-visible:ring-3 focus-visible:ring-ring/50 disabled:opacity-30 data-[state=checked]:border-foreground"
          >
            <span
              style={{
                backgroundColor: `var(--c-${color})`,
                color: `var(--c${color === "plum" ? "-plum" : ""}-foreground)`,
              }}
              className="flex size-full items-center justify-center rounded-full"
            >
              {color === value && (
                <Check aria-hidden size={18} strokeWidth={3} />
              )}
              {by && <X aria-hidden size={16} />}
            </span>
          </RadioGroup.Item>
        );
      })}
    </RadioGroup.Root>
  );
};
