import { CategoryMark } from "@components/category/mark";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useTimeText } from "@hooks/time/useTimeText";
import { aloud } from "@utils/helpers/formatMinutes";
import { timeOn } from "@utils/helpers/span";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntrySheetRoutinesProps } from "./types";

export const EntrySheetRoutines = ({
  items,
  names,
  date,
  day,
  onPick,
  onNew,
}: EntrySheetRoutinesProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("entrySheet.routines");
  const { name: categoryName } = useCategoryInfo();

  return (
    <div className="flex flex-col gap-2.5">
      {day && (
        <p className="text-sm leading-5 font-semibold text-muted-foreground">
          {t("day", { day })}
        </p>
      )}
      {items.length > 0 ? (
        <ul className="flex flex-col gap-2">
          {items.map((routine) => {
            const time = formatMinutes(timeOn(date, routine).minutes);
            return (
              <li key={routine.id}>
                <button
                  type="button"
                  aria-label={aloud(t("add", { name: routine.name, time }))}
                  onClick={() => onPick(routine)}
                  className="flex min-h-15 w-full items-center gap-3 rounded-row bg-card py-2 pr-4 pl-2 text-left shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <CategoryMark category={routine.category} size={44} />
                  <span className="min-w-0 flex-1">
                    <span className="block truncate text-body leading-5 font-bold">
                      {routine.name}
                    </span>
                    {names && (
                      <span className="block truncate text-note leading-4.5 font-medium text-muted-foreground">
                        {categoryName(routine.category)}
                      </span>
                    )}
                  </span>
                  <span className="text-body font-bold whitespace-nowrap">
                    {time}
                  </span>
                  <Plus aria-hidden size={20} />
                </button>
              </li>
            );
          })}
        </ul>
      ) : (
        <div className="rounded-row bg-muted px-4 py-3.5">
          <p className="text-body leading-5.5 font-bold">{t("emptyTitle")}</p>
          <p className="text-sm leading-5 font-medium text-muted-foreground">
            {t("emptyText")}
          </p>
        </div>
      )}
      <Button type="button" variant="secondary" onClick={onNew}>
        <Plus aria-hidden />
        {t("new")}
      </Button>
    </div>
  );
};
