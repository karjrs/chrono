import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { usePeriodTotals } from "@hooks/entries/usePeriodTotals";
import { useNow } from "@hooks/time/useNow";
import { useTimeText } from "@hooks/time/useTimeText";
import { useEntries } from "@services/entries";
import type { Entry } from "@services/entries/types";
import { usePlans } from "@services/plans";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import type { NumberId } from "@services/settings/types";
import { gaugeNumbers } from "@utils/helpers/gaugeNumbers";
import type { GaugeNumber } from "@utils/helpers/gaugeNumbers/types";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { round15 } from "@utils/helpers/round15";
import { wholeHours } from "@utils/helpers/wholeHours";
import { useTranslations } from "next-intl";
import type { GaugeNumbersArgs, NumberText } from "./types";

const USUAL_DAYS = 30;

const daysBetween = (from: string, to: string) =>
  Math.round(
    (fromLocalDate(to).getTime() - fromLocalDate(from).getTime()) / 864e5,
  );

const sumsByDay = (entries: Entry[], from: string, days: number) =>
  Array.from({ length: days }, (_, i) => {
    const date = shiftDay(from, i);
    return entries
      .filter((entry) => entry.date === date)
      .reduce((sum, entry) => sum + entry.minutes, 0);
  });

// The numbers under the overview clock for one period, as text.
export const useGaugeNumbers = ({
  scope,
  offset,
  first,
}: GaugeNumbersArgs): Record<NumberId, NumberText | null> => {
  const t = useTranslations("today.numbers");
  const formatMinutes = useTimeText();
  const now = useNow();
  const today = toLocalDate(now);
  const settings = useSettings();
  const categories = useCategoryInfo();
  const plans = usePlans();
  const saved = useSaved();
  const { period, day, long, list, minutes, plannedOf, minuteOfDay } =
    usePeriodTotals({
      scope,
      offset,
      first,
      weekStart: settings.data?.weekStart ?? 1,
      now,
      ids: categories.ids,
      plans: plans.data ?? [],
    });
  const before = useEntries(
    { from: shiftDay(period.from, -USUAL_DAYS), to: shiftDay(period.from, -1) },
    day,
  );
  const live = period.from <= today && today <= period.to;
  const hidden = settings.data?.hidden ?? [];
  const visible = categories.ids.filter((id) => !hidden.includes(id));
  const bed = [...(saved.data ?? [])]
    .sort((a, b) => a.position - b.position)
    .find(
      (routine) =>
        routine.category === "sleep" &&
        routine.from != null &&
        routine.to != null,
    );

  // A day: the mean of the 30 days before, from the first with entries; a
  // longer period: its sum by its days up to today, from the first entry.
  const usual = (() => {
    if (day) {
      const sums = sumsByDay(
        before.data ?? [],
        shiftDay(period.from, -USUAL_DAYS),
        USUAL_DAYS,
      ).reverse();
      const days = sums.findLastIndex((sum) => sum > 0) + 1;
      return days
        ? round15(sums.slice(0, days).reduce((a, b) => a + b, 0) / days)
        : 0;
    }
    const days = Math.min(daysBetween(period.from, today), period.days - 1) + 1;
    const sums = sumsByDay(list, period.from, days);
    const start = sums.findIndex((sum) => sum > 0);
    return start < 0
      ? 0
      : round15(sums.reduce((a, b) => a + b, 0) / (sums.length - start));
  })();

  const numbers = gaugeNumbers({
    categories: visible,
    planned: Object.fromEntries(visible.map((id) => [id, plannedOf(id)])),
    done: Object.fromEntries(
      categories.ids.map((id, i) => [
        id,
        long ? wholeHours(minutes[i]) : minutes[i],
      ]),
    ),
    live,
    day,
    now: minuteOfDay,
    bed: bed ? { from: bed.from as number, to: bed.to as number } : undefined,
    after: live ? daysBetween(today, period.to) : 0,
    usual,
  });

  const say = (value: number) =>
    formatMinutes(long ? wholeHours(value) : value);
  const text = (number: GaugeNumber | null): NumberText | null => {
    if (!number) return null;
    switch (number.kind) {
      case "left":
        return [say(number.minutes), t("left")];
      case "ready":
        return [t("ready.value"), t("ready.label")];
      case "percent":
        return [`${number.percent}%`, t("percent")];
      case "goals":
        return [t("goals.value", number), t("goals.label", { of: number.of })];
      case "bedtime":
        return [t("bedtime.value"), t("bedtime.label")];
      case "daysLeft":
        return [t("daysLeft", { days: number.days }), t("toEnd")];
      case "near":
        return [
          categories.name(number.category),
          t("near", { time: say(number.minutes) }),
        ];
      default:
        return [say(number.minutes), t(number.kind)];
    }
  };

  return Object.fromEntries(
    Object.entries(numbers).map(([id, number]) => [id, text(number)]),
  ) as Record<NumberId, NumberText | null>;
};
