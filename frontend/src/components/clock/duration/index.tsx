import { useSettings } from "@services/settings";
import { cn } from "@utils/helpers/cn";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { UNITS } from "@utils/helpers/formatMinutes/consts";
import { useLocale } from "next-intl";
import type { ClockDurationProps } from "./types";

export const ClockDuration = ({
  minutes,
  running,
  unitClassName,
  className,
}: ClockDurationProps) => {
  const format = useSettings().data?.timeFormat ?? "short";
  const mark = useLocale() === "pl" ? "," : ".";
  const [hourUnit, minuteUnit] = UNITS[format];
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  return (
    <span
      className={cn(
        "flex items-baseline justify-center gap-1.5 whitespace-nowrap tabular-nums",
        className,
      )}
    >
      {format === "decimal" ? (
        <span>
          {formatMinutes(minutes, format, running, mark).slice(0, -2)}
          <span className={unitClassName}>{hourUnit}</span>
        </span>
      ) : (
        <>
          {hours > 0 && (
            <span>
              {hours}
              <span className={unitClassName}>{hourUnit}</span>
            </span>
          )}
          {(rest > 0 || hours === 0 || (running && hours < 100)) && (
            <span>
              {running && hours > 0 ? String(rest).padStart(2, "0") : rest}
              <span className={unitClassName}>{minuteUnit}</span>
            </span>
          )}
        </>
      )}
    </span>
  );
};
