import { CategoryMark } from "@components/category/mark";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useDaysText } from "@hooks/time/useDaysText";
import { useTimeText } from "@hooks/time/useTimeText";
import { aloud } from "@utils/helpers/formatMinutes";
import { ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { WEEK } from "../consts";
import { PlanWeek } from "../week";
import type { PlanRowProps } from "./types";

export const PlanRow = ({
  category,
  rank,
  plan,
  weekStart,
  onOpen,
}: PlanRowProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("plan.row");
  const tDays = useTranslations("common.weekdays");
  const name = useCategoryInfo().name(category);
  const days = useDaysText()(plan.days);
  const hours = formatMinutes(plan.minutes);

  return (
    <li>
      <button
        type="button"
        aria-haspopup="dialog"
        aria-label={aloud(t("label", { name, hours, days, rank }))}
        onClick={onOpen}
        className="flex w-full flex-col gap-2 rounded-row bg-card px-2.5 pt-2.5 pb-3 text-left text-foreground shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="flex w-full items-center gap-2.5 pr-0.5 pl-1.5">
          <CategoryMark category={category} size={28} solid />
          <span className="min-w-0 flex-1 truncate text-base leading-7 font-bold">
            {name}
          </span>
          <span className="text-body leading-5 font-bold">{hours}</span>
          <ChevronRight
            aria-hidden
            size={18}
            className="text-muted-foreground"
          />
        </span>
        <PlanWeek
          category={category}
          days={WEEK[weekStart].map((day) => ({
            key: String(day),
            text: tDays(`short.${day}`),
            part: plan.days.includes(day) ? plan.minutes / (24 * 60) : 0,
          }))}
        />
      </button>
    </li>
  );
};
