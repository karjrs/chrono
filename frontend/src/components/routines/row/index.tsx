import { CategoryMark } from "@components/category/mark";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useSpanText } from "@hooks/entries/useSpanText";
import { useDaysText } from "@hooks/time/useDaysText";
import { useTimeText } from "@hooks/time/useTimeText";
import { ChevronDown, ChevronUp, Pencil, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { RoutinesRowProps } from "./types";

export const RoutinesRow = ({
  routine,
  first,
  last,
  onUp,
  onDown,
  onEdit,
  onAdd,
  onCategory,
}: RoutinesRowProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("routines.row");
  const tCategory = useTranslations("routines.category");
  const { name: categoryName } = useCategoryInfo();
  const { name } = routine;
  const daysText = useDaysText();
  const time = [formatMinutes(routine.minutes), useSpanText()(routine)]
    .filter(Boolean)
    .join(", ");

  return (
    <li className="flex min-h-23 items-center rounded-row bg-card pr-2.5 pl-0.5 text-foreground shadow-lift">
      <div className="flex w-11 shrink-0 flex-col">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("up", { name })}
          disabled={first}
          onClick={onUp}
          className="disabled:opacity-25"
        >
          <ChevronUp aria-hidden size={18} strokeWidth={2.6} />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("down", { name })}
          disabled={last}
          onClick={onDown}
          className="disabled:opacity-25"
        >
          <ChevronDown aria-hidden size={18} strokeWidth={2.6} />
        </Button>
      </div>
      <div className="min-w-0 flex-1 py-2 pl-1">
        <button
          type="button"
          aria-label={t("edit", { name })}
          onClick={onEdit}
          className="block w-full min-w-0 rounded-field text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <span className="block truncate text-body leading-5 font-bold">
            {name}
          </span>
          <span className="block truncate text-note leading-4.5 font-medium text-muted-foreground">
            {time}
          </span>
          {routine.auto && (
            <span className="block truncate text-note leading-4.5 font-semibold text-muted-foreground">
              {t("auto", { days: daysText(routine.auto.days) })}
            </span>
          )}
        </button>
        <button
          type="button"
          aria-label={tCategory("label", {
            name,
            category: categoryName(routine.category),
          })}
          onClick={onCategory}
          className="mt-0.5 flex min-h-11 items-center gap-1.5 rounded-field pr-2 text-sm leading-5 font-semibold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        >
          <CategoryMark category={routine.category} size={22} solid />
          {categoryName(routine.category)}
          <Pencil aria-hidden size={13} className="text-muted-foreground" />
        </button>
      </div>
      <Button
        type="button"
        variant="soft"
        size="icon"
        aria-label={t("add", { name })}
        onClick={onAdd}
      >
        <Plus aria-hidden />
      </Button>
    </li>
  );
};
