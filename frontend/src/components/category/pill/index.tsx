import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { cn } from "@utils/helpers/cn";
import { CategoryMark } from "../mark";
import type { CategoryPillProps } from "./types";

export const CategoryPill = ({ category, className }: CategoryPillProps) => {
  const { name } = useCategoryInfo();

  return (
    <span
      className={cn(
        "flex h-8.5 w-fit items-center gap-1.75 rounded-full bg-muted pr-3.25 pl-1.5 text-note leading-4.5 font-bold whitespace-nowrap text-foreground",
        className,
      )}
    >
      <CategoryMark category={category} size={22} solid />
      {name(category)}
    </span>
  );
};
