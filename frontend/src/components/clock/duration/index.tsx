import { cn } from "@utils/helpers/cn";
import type { ClockDurationProps } from "./types";

export const ClockDuration = ({
  minutes,
  running,
  unitClassName,
  className,
}: ClockDurationProps) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  return (
    <span
      className={cn(
        "flex items-baseline justify-center gap-1.5 whitespace-nowrap tabular-nums",
        className,
      )}
    >
      {hours > 0 && (
        <span>
          {hours}
          <span className={unitClassName}> h</span>
        </span>
      )}
      {(rest > 0 || hours === 0 || (running && hours < 100)) && (
        <span>
          {running && hours > 0 ? String(rest).padStart(2, "0") : rest}
          <span className={unitClassName}> min</span>
        </span>
      )}
    </span>
  );
};
