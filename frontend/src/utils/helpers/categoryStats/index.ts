import { fromLocalDate, shiftDay } from "../localDate";
import { getPeriod } from "../period";
import type { Period, Scope } from "../period/types";
import { wholeHours } from "../wholeHours";
import { MEAN_DAYS, TOP_NAMES } from "./consts";
import type { CategoryBar, CategoryStatsInput } from "./types";

const earlier = (a: string, b: string) => (a < b ? a : b);
const later = (a: string, b: string) => (a > b ? a : b);

export const statsRange = (
  scope: Scope,
  period: Period,
  today: string,
  weekStart: number,
) => {
  const end = earlier(period.to, today);
  const week = getPeriod("week", fromLocalDate(today), weekStart);
  return {
    from: earlier(
      earlier(shiftDay(period.from, scope === "day" ? -6 : 0), week.from),
      shiftDay(end, 1 - 2 * MEAN_DAYS),
    ),
    to: later(period.to, week.to),
  };
};

export const categoryStats = ({
  entries,
  category,
  scope,
  period,
  today,
  weekStart,
  plan,
  daysPerWeek,
}: CategoryStatsInput) => {
  const mine = entries.filter((entry) => entry.category === category);
  const sum = (from: string, to: string) =>
    mine.reduce(
      (total, e) => total + (e.date >= from && e.date <= to ? e.minutes : 0),
      0,
    );

  let bars: CategoryBar[];
  let chartPlan = plan;
  if (scope === "year") {
    const year = fromLocalDate(period.from).getFullYear();
    bars = Array.from({ length: 12 }, (_, month) => {
      const { from, to } = getPeriod("month", new Date(year, month, 1));
      return { from, to, minutes: wholeHours(sum(from, to)) };
    });
    chartPlan = wholeHours((plan * daysPerWeek * 52) / 12);
  } else if (scope === "month") {
    bars = [];
    for (let i = 0; i < period.days; i += 7) {
      const from = shiftDay(period.from, i);
      const to = shiftDay(period.from, Math.min(i + 6, period.days - 1));
      bars.push({ from, to, minutes: sum(from, to) });
    }
    chartPlan = plan * daysPerWeek;
  } else {
    const first = scope === "day" ? shiftDay(period.from, -6) : period.from;
    bars = Array.from({ length: 7 }, (_, i) => {
      const day = shiftDay(first, i);
      return { from: day, to: day, minutes: sum(day, day) };
    });
  }
  const live = bars.findIndex((bar) => today >= bar.from && today <= bar.to);

  const mean = (to: string) =>
    Math.round(sum(shiftDay(to, 1 - MEAN_DAYS), to) / MEAN_DAYS / 5) * 5;
  const end = earlier(period.to, today);
  const week = getPeriod("week", fromLocalDate(today), weekStart);

  const names = new Map<string, number>();
  for (const e of mine) {
    if (e.date >= period.from && e.date <= period.to) {
      names.set(e.name, (names.get(e.name) ?? 0) + e.minutes);
    }
  }

  return {
    bars,
    chartPlan,
    selected: live >= 0 ? live : scope === "day" ? 6 : 0,
    mean: mean(end),
    meanBefore: mean(shiftDay(end, -MEAN_DAYS)),
    week: sum(week.from, week.to),
    weekPlan: plan * daysPerWeek,
    top: [...names].sort((a, b) => b[1] - a[1]).slice(0, TOP_NAMES),
  };
};
