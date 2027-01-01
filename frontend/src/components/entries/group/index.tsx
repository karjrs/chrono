import { CategoryMark } from "@components/category/mark";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useSpanText } from "@hooks/entries/useSpanText";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { Ellipsis } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntriesGroupProps } from "./types";

export const EntriesGroup = ({
  category,
  entries,
  onEdit,
  onMore,
}: EntriesGroupProps) => {
  const t = useTranslations("entries.group");
  const { name: categoryName } = useCategoryInfo();
  const name = categoryName(category);
  const spanText = useSpanText();
  const sum = entries.reduce((total, entry) => total + entry.minutes, 0);

  return (
    <section
      aria-label={name}
      className="rounded-row bg-card pt-1 pb-1.5 text-foreground shadow-lift"
    >
      <div className="flex min-h-10 items-center gap-2.5 pr-4 pl-3">
        <CategoryMark category={category} size={28} solid />
        <h2 className="min-w-0 flex-1 font-display text-base leading-5.5 font-semibold">
          {name}
        </h2>
        {entries.length > 1 && (
          <span className="text-sm leading-5 font-semibold text-muted-foreground">
            {formatMinutes(sum)}
          </span>
        )}
      </div>
      <ul>
        {entries.map((entry) => {
          const time = formatMinutes(entry.minutes);
          const sub = [spanText(entry), entry.note].filter(Boolean).join(", ");
          return (
            <li
              key={`${entry.id}${entry.part ?? ""}`}
              className="flex items-center pr-1"
            >
              <button
                type="button"
                aria-label={t("edit", {
                  name: entry.name,
                  time,
                  category: name,
                })}
                onClick={() => onEdit(entry)}
                className="flex min-h-12 min-w-0 flex-1 items-center gap-3 rounded-field py-1 pl-12.5 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
              >
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-body leading-5 font-medium">
                    {entry.name}
                  </span>
                  {sub && (
                    <span className="block truncate text-note leading-4.5 font-medium text-muted-foreground">
                      {sub}
                    </span>
                  )}
                </span>
                <span className="text-body leading-5 font-bold whitespace-nowrap">
                  {time}
                </span>
              </button>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("more", { name: entry.name })}
                onClick={() => onMore(entry)}
              >
                <Ellipsis aria-hidden className="rotate-90" />
              </Button>
            </li>
          );
        })}
      </ul>
    </section>
  );
};
