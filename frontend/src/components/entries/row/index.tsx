import { CategoryMark } from "@components/category/mark";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useSpanText } from "@hooks/entries/useSpanText";
import { useTimeText } from "@hooks/time/useTimeText";
import { aloud } from "@utils/helpers/formatMinutes";
import { Ellipsis } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntriesRowProps } from "./types";

export const EntriesRow = ({ entry, onEdit, onMore }: EntriesRowProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("entries.row");
  const { name: categoryName } = useCategoryInfo();
  const time = formatMinutes(entry.minutes);
  const spanText = useSpanText()(entry);

  return (
    <li className="flex h-17 items-center rounded-row bg-card pr-1 text-foreground shadow-lift">
      <button
        type="button"
        aria-label={aloud(t("edit", { name: entry.name, time }))}
        onClick={onEdit}
        className="flex h-full min-w-0 flex-1 items-center gap-3.5 rounded-row pl-3 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <CategoryMark category={entry.category} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-body leading-5 font-bold">
            {entry.name}
          </span>
          <span className="block truncate text-note leading-4.5 font-medium text-muted-foreground">
            {[categoryName(entry.category), spanText, entry.note]
              .filter(Boolean)
              .join(", ")}
          </span>
        </span>
        <span className="text-body font-bold whitespace-nowrap">{time}</span>
      </button>
      {onMore ? (
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("more", { name: entry.name })}
          onClick={onMore}
        >
          <Ellipsis aria-hidden className="rotate-90" />
        </Button>
      ) : (
        <span className="w-3" />
      )}
    </li>
  );
};
