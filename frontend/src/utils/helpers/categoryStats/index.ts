import { fromLocalDate, shiftDay } from "../localDate";
import { getPeriod } from "../period";
import type { Period, Scope } from "../period/types";
import { periodPlan, planOn } from "../periodPlan";
import { round15 } from "../round15";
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
  const week = getPeriod("week", fromLocalDate(end), weekStart);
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
  plans,
}: CategoryStatsInput) => {
  const template = planOn(plans, category, today);
  const plan = template?.minutes ?? 0;
  const daysPerWeek = template?.days.length ?? 0;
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

  const end = earlier(period.to, today);
  const reach = shiftDay(end, 1 - 2 * MEAN_DAYS);
  // The first entry in the app, not of this category: a new user's mean is not
  // spread over a month they did not use the app.
  const first = entries.reduce(
    (oldest, e) =>
      e.date >= reach && e.date <= end ? earlier(oldest, e.date) : oldest,
    end,
  );
  const age = Math.round(
    (fromLocalDate(end).getTime() - fromLocalDate(first).getTime()) /
      86_400_000,
  );
  const meanDays = Math.min(MEAN_DAYS, age + 1);
  const mean = (to: string, days: number) =>
    round15(sum(shiftDay(to, 1 - days), to) / days);
  const week = getPeriod("week", fromLocalDate(end), weekStart);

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
    mean: mean(end, meanDays),
    meanDays,
    meanBefore:
      age >= 2 * MEAN_DAYS - 1
        ? mean(shiftDay(end, -MEAN_DAYS), MEAN_DAYS)
        : undefined,
    week: sum(week.from, week.to),
    weekFrom: week.from,
    thisWeek: today >= week.from && today <= week.to,
    weekPlan: periodPlan(plans, category, week.from, 7),
    top: [...names].sort((a, b) => b[1] - a[1]).slice(0, TOP_NAMES),
  };
};
