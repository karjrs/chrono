import { useSettings } from "@services/settings";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { useLocale } from "next-intl";
import { useCallback } from "react";

// Durations in the format picked in Settings. A screen reader label wraps
// its text in `aloud`.
export const useTimeText = () => {
  const format = useSettings().data?.timeFormat ?? "short";
  const mark = useLocale() === "pl" ? "," : ".";
  return useCallback(
    (minutes: number, running = false) =>
      formatMinutes(minutes, format, running, mark),
    [format, mark],
  );
};
