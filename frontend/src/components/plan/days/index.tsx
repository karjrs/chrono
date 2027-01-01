import { cn } from "@utils/helpers/cn";
import { useTranslations } from "next-intl";
import type { PlanDaysProps } from "./types";

export const PlanDays = ({ value, weekStart, onChange }: PlanDaysProps) => {
  const t = useTranslations("common.weekdays");
  const days = weekStart === 0 ? [7, 1, 2, 3, 4, 5, 6] : [1, 2, 3, 4, 5, 6, 7];

  return (
    <fieldset
      aria-label={t("label")}
      className="grid grid-cols-7 justify-items-center"
    >
      {days.map((day) => {
        const on = value.includes(day);
        return (
          <button
            key={day}
            type="button"
            aria-label={t(`long.${day}`)}
            aria-pressed={on}
            onClick={() =>
              onChange(
                on ? value.filter((other) => other !== day) : [...value, day],
              )
            }
            className={cn(
              "size-11 max-w-full rounded-full text-sm font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              on ? "bg-sel text-sel-foreground" : "bg-muted text-foreground",
            )}
          >
            {t(`pick.${day}`)}
          </button>
        );
      })}
    </fieldset>
  );
};
