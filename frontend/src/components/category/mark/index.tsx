import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { cn } from "@utils/helpers/cn";
import type { CategoryMarkProps } from "./types";

export const CategoryMark = ({
  category,
  size = 44,
  solid = false,
  className,
}: CategoryMarkProps) => {
  const Icon = useCategoryInfo().icon(category);
  const color = `var(--cat-${category})`;
  const glyph = solid ? Math.round(size * (size > 40 ? 0.46 : 0.65)) : 20;

  return (
    <span
      aria-hidden
      style={
        solid
          ? { width: size, height: size, backgroundColor: color }
          : { width: size, height: size, color }
      }
      className={cn(
        "flex shrink-0 items-center justify-center",
        solid
          ? cn(
              "rounded-full",
              category === "sleep"
                ? "text-sleep-foreground"
                : "text-primary-foreground",
            )
          : "rounded-2xl bg-muted",
        className,
      )}
    >
      <Icon size={glyph} strokeWidth={2.4} />
    </span>
  );
};
