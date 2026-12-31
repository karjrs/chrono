import { CategoryMark } from "@components/category/mark";
import { Button } from "@components/common/ui/button";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { Ellipsis } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntriesRowProps } from "./types";

// design/WierszWpisu.dc.html: tap to edit, three dots for the menu.
export const EntriesRow = ({ entry, onEdit, onMore }: EntriesRowProps) => {
  const t = useTranslations("entries.row");
  const tCategory = useTranslations("common.categories");
  const time = formatMinutes(entry.minutes);

  return (
    <li className="flex h-[68px] items-center rounded-row bg-card pr-1 text-foreground shadow-lift">
      <button
        type="button"
        aria-label={t("edit", { name: entry.name, time })}
        onClick={onEdit}
        className="flex h-full min-w-0 flex-1 items-center gap-3.5 rounded-row pl-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <CategoryMark category={entry.category} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-[15px] leading-5 font-bold">
            {entry.name}
          </span>
          <span className="block truncate text-[13px] leading-[18px] font-medium text-muted-foreground">
            {tCategory(entry.category)}
            {entry.note && `, ${entry.note}`}
          </span>
        </span>
        <span className="text-[15px] font-bold whitespace-nowrap">{time}</span>
      </button>
      <Button
        type="button"
        variant="ghost"
        size="icon"
        aria-label={t("more", { name: entry.name })}
        onClick={onMore}
      >
        <Ellipsis aria-hidden className="rotate-90" />
      </Button>
    </li>
  );
};
