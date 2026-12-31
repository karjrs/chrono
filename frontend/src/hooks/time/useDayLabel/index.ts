import { fromLocalDate, shiftDay } from "@utils/helpers/localDate";
import { useLocale, useTranslations } from "next-intl";

// "Today, December 31" / "Yesterday, December 30" / "Tuesday, December 29"
// for a 'YYYY-MM-DD' day, relative to `today`.
export const useDayLabel = (today: string) => {
  const t = useTranslations("common.days");
  const locale = useLocale();

  return (day: string) => {
    const date = fromLocalDate(day);
    const dayMonth = date.toLocaleDateString(locale, {
      day: "numeric",
      month: "long",
    });
    if (day === today) return `${t("today")}, ${dayMonth}`;
    if (day === shiftDay(today, -1)) return `${t("yesterday")}, ${dayMonth}`;
    const weekday = date.toLocaleDateString(locale, { weekday: "long" });
    return `${weekday.charAt(0).toUpperCase()}${weekday.slice(1)}, ${dayMonth}`;
  };
};
