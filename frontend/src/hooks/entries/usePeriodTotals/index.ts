import { usePlace } from "@hooks/place/usePlace";
import { useEntries } from "@services/entries";
import type { Category } from "@services/entries/types";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { minutesByCategory } from "@utils/helpers/minutesByCategory";
import { getPeriod, shiftPeriod } from "@utils/helpers/period";
import { periodPlan, planOn } from "@utils/helpers/periodPlan";
import { splitDay } from "@utils/helpers/span";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { wholeHours } from "@utils/helpers/wholeHours";
import type { PeriodTotalsInput } from "./types";

// Everything the Overview counts for one period: its clock and its cards.
export const usePeriodTotals = ({
  scope,
  offset,
  first,
  weekStart,
  now,
  ids,
  plans,
}: PeriodTotalsInput) => {
  const today = toLocalDate(now);
  const period = getPeriod(
    scope,
    shiftPeriod(scope, now, offset),
    first ?? weekStart,
  );
  const entries = useEntries({ from: period.from, to: period.to });
  const day = scope === "day";
  const live = day && offset === 0;
  const long = scope === "month" || scope === "year";
  const list = entries.data ?? [];
  const minutes = minutesByCategory(list, ids);
  // Only the day's big clock splits an entry over midnight; the cards and the
  // plan count it whole on its end day.
  const next = useEntries(
    { from: shiftDay(period.from, 1), to: shiftDay(period.from, 1) },
    day,
  );
  const clockMinutes = day
    ? minutesByCategory(splitDay(list, next.data ?? []), ids)
    : minutes;
  const sum = clockMinutes.reduce((total, value) => total + value, 0);
  const total = long ? wholeHours(sum) : sum;
  const spentOf = (value: Category) => {
    const spent = minutes[ids.indexOf(value)];
    return long ? wholeHours(spent) : spent;
  };
  const cap = period.days * 1440;
  const { coords } = usePlace();
  const sun = getSunTimes(fromLocalDate(period.from), coords);
  const minuteOfDay = now.getHours() * 60 + now.getMinutes();
  const night = minuteOfDay < sun[0] || minuteOfDay >= sun[1];
  const plannedOf = (value: Category) => {
    const planned = periodPlan(plans, value, period.from, period.days);
    return long ? wholeHours(planned) : planned;
  };
  // Without a plan in the period the clock keeps the usual day's scale.
  const goalOf = (value: Category) =>
    plannedOf(value) || (planOn(plans, value, today)?.minutes ?? 0);

  return {
    period,
    entries,
    day,
    live,
    long,
    list,
    minutes,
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
  };
};
