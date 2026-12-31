import { cn } from "@utils/helpers/cn";
import { CATEGORY_COLORS, CATEGORY_ICONS } from "../consts";
import type { CategoryMarkProps } from "./types";

// design/ZnakKategorii.dc.html. Decorative: the category name stands next to it.
export const CategoryMark = ({
  category,
  size = 44,
  solid = false,
  className,
}: CategoryMarkProps) => {
  const Icon = CATEGORY_ICONS[category];
  const colors = CATEGORY_COLORS[category];
  const glyph = solid ? Math.round(size * (size > 40 ? 0.46 : 0.65)) : 20;

  return (
    <span
      aria-hidden
      style={{ width: size, height: size }}
      className={cn(
        "flex shrink-0 items-center justify-center",
        solid
          ? cn(
              "rounded-full",
              colors.bg,
              category === "sleep"
                ? "text-sleep-foreground"
                : "text-primary-foreground",
            )
          : cn("rounded-2xl bg-muted", colors.text),
        className,
      )}
    >
      <Icon size={glyph} strokeWidth={2.4} />
    </span>
  );
};
