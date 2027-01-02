import { ClockBig } from "@components/clock/big";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { usePeriodTotals } from "@hooks/entries/usePeriodTotals";
import { useTimeText } from "@hooks/time/useTimeText";
import { aloud } from "@utils/helpers/formatMinutes";
import type { Scope } from "@utils/helpers/period/types";
import { planNote } from "@utils/helpers/planNote";
import { wholeHours } from "@utils/helpers/wholeHours";
import {
  CalendarDays,
  CalendarMinus2,
  CalendarRange,
  Moon,
  Sun,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { ViewTransition } from "react";
import type { TodayClockProps } from "./types";

// The big clock of one period, so the days beside it can be drawn too.
export const TodayClock = ({
  category,
  iconTap,
  openCategory,
  centre,
  ...input
}: TodayClockProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("today");
  const categories = useCategoryInfo();
  const { ids, scope } = input;
  const {
    day,
    live,
    long,
    clockMinutes,
    sum,
    total,
    spentOf,
    cap,
    sun,
    minuteOfDay,
    night,
    plannedOf,
    goalOf,
  } = usePeriodTotals(input);
  const scopeIcon = day
    ? live && night
      ? Moon
      : Sun
    : { week: CalendarMinus2, month: CalendarDays, year: CalendarRange }[
        scope as Exclude<Scope, "day">
      ];

  return category ? (
    <ViewTransition
      key={category}
      name={centre ? `clock-${category}` : undefined}
      share="morph"
      default="none"
    >
      <ClockBig
        categories={ids}
        minutes={ids.map((value) =>
          value === category ? Math.min(spentOf(value), goalOf(value)) : 0,
        )}
        cap={goalOf(category)}
        total={spentOf(category)}
        sub={
          planNote(spentOf(category), plannedOf(category)) === "of"
            ? t("clock.of", {
                cap: formatMinutes(goalOf(category)),
              })
            : t(`clock.${planNote(spentOf(category), plannedOf(category))}`)
        }
        label={t("preview.clock", {
          name: categories.name(category),
          total: aloud(formatMinutes(spentOf(category))),
          cap: aloud(formatMinutes(goalOf(category))),
        })}
        icon={scopeIcon}
        {...iconTap}
        full={goalOf(category) > 0 && spentOf(category) >= goalOf(category)}
        tone={category}
      />
    </ViewTransition>
  ) : (
    <ViewTransition
      name={centre ? "clock-all" : undefined}
      share="morph"
      default="none"
    >
      <ClockBig
        categories={ids}
        minutes={clockMinutes}
        cap={Math.max(cap, sum)}
        total={total}
        sub={
          sum >= cap
            ? t(`clock.whole.${scope}`)
            : t("clock.of", { cap: formatMinutes(cap) })
        }
        full={sum >= cap}
        label={t(
          live
            ? night
              ? "clock.labelNight"
              : "clock.labelDay"
            : "clock.label",
          {
            total: aloud(formatMinutes(total)),
            cap: aloud(formatMinutes(cap)),
          },
        )}
        icon={scopeIcon}
        {...iconTap}
        parts={ids.map((value, i) => ({
          name: categories.name(value),
          icon: categories.icon(value),
          minutes: long ? wholeHours(clockMinutes[i]) : clockMinutes[i],
        }))}
        onPick={openCategory}
        sun={day ? sun : undefined}
        now={live ? minuteOfDay : undefined}
      />
    </ViewTransition>
  );
};
