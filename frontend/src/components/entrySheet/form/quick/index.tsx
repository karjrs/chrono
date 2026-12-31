import { CategoryMark } from "@components/category/mark";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { useTranslations } from "next-intl";
import type { EntrySheetFormQuickProps } from "./types";

export const EntrySheetFormQuick = ({
  items,
  onPick,
}: EntrySheetFormQuickProps) => {
  const t = useTranslations("entrySheet.quick");

  return (
    <div>
      <p className="mb-2 text-sm leading-5 font-semibold text-muted-foreground">
        {t("label")}
      </p>
      <div className="-mx-5 flex gap-2 overflow-x-auto px-5 [scrollbar-width:none]">
        {items.map((saved) => {
          const time = formatMinutes(saved.minutes);
          return (
            <button
              key={saved.id}
              type="button"
              aria-label={t("add", { name: saved.name, time })}
              onClick={() => onPick(saved)}
              className="flex h-12.5 shrink-0 items-center gap-2.5 rounded-full bg-card pr-4 pl-2 text-left shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <CategoryMark category={saved.category} size={34} solid />
              <span>
                <span className="block text-sm leading-4.5 font-bold whitespace-nowrap">
                  {saved.name}
                </span>
                <span className="block text-xs leading-4 font-semibold whitespace-nowrap text-muted-foreground">
                  {time}
                </span>
              </span>
            </button>
          );
        })}
      </div>
    </div>
  );
};
