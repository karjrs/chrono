import { cn } from "@utils/helpers/cn";
import { useTranslations } from "next-intl";
import { WEEK } from "../consts";
import type { PlanDaysProps } from "./types";

export const PlanDays = ({ value, weekStart, onChange }: PlanDaysProps) => {
  const t = useTranslations("common.weekdays");

  return (
    <fieldset
      aria-label={t("label")}
      className="grid grid-cols-7 justify-items-center"
    >
      {WEEK[weekStart].map((day) => {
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
              "size-11 max-w-full rounded-full text-sm font-bold transition-colors duration-300 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
              on ? "bg-pick text-pick-foreground" : "bg-muted text-foreground",
            )}
          >
            {t(`pick.${day}`)}
          </button>
        );
      })}
    </fieldset>
  );
};
