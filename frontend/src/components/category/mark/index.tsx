import { CATEGORY_ICONS } from "@components/category/consts";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { cn } from "@utils/helpers/cn";
import type { CategoryMarkProps } from "./types";

export const CategoryMark = ({
  category,
  icon,
  size = 44,
  solid = false,
  className,
}: CategoryMarkProps) => {
  const info = useCategoryInfo();
  const Icon = (icon && CATEGORY_ICONS[icon]) || info.icon(category);
  const color = `var(--cat-${category})`;
  const glyph = solid ? Math.round(size * (size > 40 ? 0.46 : 0.65)) : 20;

  return (
    <span
      aria-hidden
      style={
        solid
          ? {
              width: size,
              height: size,
              backgroundColor: color,
              color: `var(--ink-${category})`,
            }
          : { width: size, height: size, color }
      }
      className={cn(
        "flex shrink-0 items-center justify-center",
        solid ? "rounded-full" : "rounded-2xl bg-muted",
        className,
      )}
    >
      <Icon size={glyph} strokeWidth={2.4} />
    </span>
  );
};
