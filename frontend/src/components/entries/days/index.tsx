import { useDayLabel } from "@hooks/time/useDayLabel";
import { cn } from "@utils/helpers/cn";
import { fromLocalDate } from "@utils/helpers/localDate";
import { useTranslations } from "next-intl";
import { RING } from "./consts";
import type { EntriesDaysProps } from "./types";

export const EntriesDays = ({
  days,
  selected,
  today,
  onPick,
}: EntriesDaysProps) => {
  const t = useTranslations("entries.days");
  const dayLabel = useDayLabel(today);

  return (
    <fieldset
      aria-label={t("label")}
      className="-mx-1.5 mb-1.5 grid min-w-0 grid-cols-7 border-0 p-0"
    >
      {days.map(({ date, minutes }) => {
        const on = date === selected;
        const future = date > today;
        const day = fromLocalDate(date);

        return (
          <button
            key={date}
            type="button"
            aria-label={dayLabel(date)}
            aria-pressed={on}
            disabled={future}
            onClick={() => onPick(date)}
            className="flex h-16.5 flex-col items-center gap-1 text-foreground"
          >
            <span
              className={cn(
                "text-xs leading-4.5 font-semibold",
                !on && "text-muted-foreground",
              )}
            >
              {t(`short.${day.getDay()}`)}
            </span>
            <span className="relative flex size-10.5 items-center justify-center">
              <svg
                aria-hidden
                viewBox="0 0 42 42"
                fill="none"
                strokeWidth={3}
                className="absolute inset-0 size-full"
              >
                <circle
                  cx={21}
                  cy={21}
                  r={15}
                  className={on ? "fill-sel" : "fill-none"}
                />
                {!future && (
                  <circle cx={21} cy={21} r={19} className="stroke-track" />
                )}
                {minutes > 0 && (
                  <circle
                    cx={21}
                    cy={21}
                    r={19}
                    strokeLinecap="round"
                    strokeDasharray={`${Math.min(1, minutes / 1440) * RING} 200`}
                    transform="rotate(-90 21 21)"
                    className="stroke-cat-recovery"
                  />
                )}
              </svg>
              <span
                className={cn(
                  "relative font-display text-body leading-5 font-semibold",
                  on && "text-sel-foreground",
                  future && "text-muted-foreground",
                )}
              >
                {day.getDate()}
              </span>
            </span>
          </button>
        );
      })}
    </fieldset>
  );
};
