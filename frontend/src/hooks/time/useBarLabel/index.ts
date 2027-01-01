import { fromLocalDate } from "@utils/helpers/localDate";
import type { Scope } from "@utils/helpers/period/types";
import { useLocale } from "next-intl";

// A chart bar's name: a month in a year, days in a month, else the weekday.
export const useBarLabel = (scope: Scope) => {
  const locale = useLocale();
  return ({ from, to }: { from: string; to: string }) => {
    const first = fromLocalDate(from);
    if (scope === "year")
      return new Intl.DateTimeFormat(locale, { month: "short" }).format(first);
    if (scope === "month")
      return `${first.getDate()}–${fromLocalDate(to).getDate()}`;
    return new Intl.DateTimeFormat(locale, { weekday: "short" }).format(first);
  };
};
