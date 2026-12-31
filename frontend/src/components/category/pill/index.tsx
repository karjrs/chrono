import { cn } from "@utils/helpers/cn";
import { useTranslations } from "next-intl";
import { CategoryMark } from "../mark";
import type { CategoryPillProps } from "./types";

// design/PastylkaKategorii.dc.html
export const CategoryPill = ({ category, className }: CategoryPillProps) => {
  const t = useTranslations("common.categories");

  return (
    <span
      className={cn(
        "flex h-[34px] w-fit items-center gap-[7px] rounded-full bg-muted pr-[13px] pl-1.5 text-[13px] leading-[18px] font-bold whitespace-nowrap text-foreground",
        className,
      )}
    >
      <CategoryMark category={category} size={22} solid />
      {t(category)}
    </span>
  );
};
