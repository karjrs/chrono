import { useTranslations } from "next-intl";

// "codziennie", "pn–pt" for a run of three or more, "6 dni w tyg." for a
// longer broken set, else the days one by one.
export const useDaysText = () => {
  const t = useTranslations("common.weekdays");

  return (days: number[]) => {
    const sorted = [...days].sort((a, b) => a - b);
    const n = sorted.length;
    const short = (day: number) => t(`short.${day}`);
    if (n === 7) return t("every");
    if (n > 2 && sorted[n - 1] - sorted[0] === n - 1)
      return `${short(sorted[0])}–${short(sorted[n - 1])}`;
    if (n > 4) return t("count", { count: n });
    return sorted.map(short).join(", ");
  };
};
