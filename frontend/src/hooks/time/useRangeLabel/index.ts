import { fromLocalDate } from "@utils/helpers/localDate";
import type { Period, Scope } from "@utils/helpers/period/types";
import { useLocale, useTranslations } from "next-intl";

const capitalize = (text: string) =>
  text.charAt(0).toUpperCase() + text.slice(1);

export const useRangeLabel = () => {
  const t = useTranslations("today.range");
  const locale = useLocale();

  // `custom`: a week from another weekday, picked in the calendar.
  return (scope: Scope, offset: number, period: Period, custom = false) => {
    const from = fromLocalDate(period.from);
    const to = fromLocalDate(period.to);
    const format = (date: Date, options: Intl.DateTimeFormatOptions) =>
      capitalize(date.toLocaleDateString(locale, options));
    const recent = !custom && offset >= -1;
    const named = offset === 0 ? t(`now.${scope}`) : t(`prev.${scope}`);

    switch (scope) {
      case "day": {
        const weekday = format(from, { weekday: "long" });
        const dayMonth = from.toLocaleDateString(locale, {
          day: "numeric",
          month: "long",
        });
        // Only the Plan goes into the future.
        if (offset === 1)
          return { heading: t("tomorrow"), sub: `${weekday}, ${dayMonth}` };
        return recent && offset <= 0
          ? { heading: named, sub: `${weekday}, ${dayMonth}` }
          : { heading: weekday, sub: dayMonth };
      }
      case "week": {
        // formatRange would add the years when a week spans New Year.
        const sub =
          from.getMonth() === to.getMonth()
            ? new Intl.DateTimeFormat(locale, {
                day: "numeric",
                month: "long",
              }).formatRange(from, to)
            : [from, to]
                .map((date) =>
                  date.toLocaleDateString(locale, {
                    day: "numeric",
                    month: "short",
                  }),
                )
                .join(" – ");
        return { heading: recent ? named : t("scopes.week"), sub };
      }
      case "month":
        return recent
          ? {
              heading: named,
              sub: format(from, { month: "long", year: "numeric" }),
            }
          : {
              heading: format(from, { month: "long" }),
              sub: String(from.getFullYear()),
            };
      case "year":
        return recent
          ? { heading: named, sub: String(from.getFullYear()) }
          : { heading: String(from.getFullYear()), sub: t("wholeYear") };
    }
  };
};
