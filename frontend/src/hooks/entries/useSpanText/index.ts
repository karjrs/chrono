import type { DayEntry } from "@services/entries/types";
import { toClock } from "@utils/helpers/span";
import { useTranslations } from "next-intl";

// "23:00–7:00", or on one of the two days of an entry over midnight
// "from 23:00" / "until 7:00", then "automatically" for one a routine added.
// Empty for a plain entry.
export const useSpanText = () => {
  const t = useTranslations("entries.span");

  const hours = ({
    from,
    to,
    part,
  }: Pick<DayEntry, "from" | "to" | "part">) => {
    if (from == null || to == null) return "";
    if (part === "from") return t("from", { time: toClock(from) });
    if (part === "to") return t("to", { time: toClock(to) });
    return `${toClock(from)}–${toClock(to)}`;
  };

  return (entry: Pick<DayEntry, "from" | "to" | "part" | "savedId">) =>
    [hours(entry), entry.savedId && t("auto")].filter(Boolean).join(", ");
};
