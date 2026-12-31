import { cn } from "@utils/helpers/cn";
import type { ClockDurationProps } from "./types";

// "7 h 30 min" with smaller units; same rules as formatMinutes.
export const ClockDuration = ({
  minutes,
  unitClassName,
  className,
}: ClockDurationProps) => {
  const hours = Math.floor(minutes / 60);
  const rest = minutes % 60;

  return (
    <span
      className={cn(
        "flex items-baseline justify-center gap-1.5 whitespace-nowrap",
        className,
      )}
    >
      {hours > 0 && (
        <span>
          {hours}
          <span className={unitClassName}> h</span>
        </span>
      )}
      {(rest > 0 || hours === 0) && (
        <span>
          {rest}
          <span className={unitClassName}> min</span>
        </span>
      )}
    </span>
  );
};
