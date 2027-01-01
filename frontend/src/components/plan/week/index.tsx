import { cn } from "@utils/helpers/cn";
import type { PlanWeekProps } from "./types";

export const PlanWeek = ({ category, days }: PlanWeekProps) => (
  <div
    aria-hidden
    className="grid grid-cols-7 justify-items-center text-foreground"
  >
    {days.map((day) => (
      <span key={day.key} className="flex flex-col items-center gap-1">
        <span
          className={cn(
            "relative flex size-9 items-center justify-center text-note leading-4",
            day.part > 0 ? "text-foreground" : "text-muted-foreground",
            day.today ? "font-bold" : "font-semibold",
          )}
        >
          {day.part > 0 && (
            <svg
              viewBox="0 0 36 36"
              fill="none"
              className="absolute inset-0 size-full"
            >
              <circle
                cx={18}
                cy={18}
                r={16}
                strokeWidth={2.8}
                className="stroke-track"
              />
              <circle
                cx={18}
                cy={18}
                r={16}
                strokeWidth={2.8}
                strokeLinecap="round"
                pathLength={1}
                strokeDasharray={`${day.part} 1`}
                transform="rotate(-90 18 18)"
                style={{ stroke: `var(--cat-${category})` }}
              />
            </svg>
          )}
          <span className="relative">{day.text}</span>
        </span>
        {day.under && (
          <span className="text-xs leading-4 font-semibold text-muted-foreground">
            {day.under}
          </span>
        )}
      </span>
    ))}
  </div>
);
