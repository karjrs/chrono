import { CATEGORY_COLORS } from "@components/category/consts";
import { CATEGORIES } from "@services/entries/consts";
import { arcPath, arcPoint, skyArcs, stackArcs } from "@utils/helpers/arc";
import { BIG, SKY } from "@utils/helpers/arc/consts";
import { cn } from "@utils/helpers/cn";
import { CalendarDays, Moon, Sun } from "lucide-react";
import { ClockDuration } from "../duration";
import type { ClockBigProps } from "./types";

const ICONS = { sun: Sun, moon: Moon, calendar: CalendarDays };

// design/DuzyZegar.dc.html, drawn on a 350 × 246 canvas that scales with the width.
export const ClockBig = ({
  minutes,
  cap,
  total,
  sub,
  label,
  icon,
  sun,
  now,
}: ClockBigProps) => {
  const arcs = stackArcs(BIG, minutes, cap);
  const sky = sun && skyArcs(sun);
  const dot =
    now === undefined ? undefined : arcPoint(SKY, now / 1440).split(" ");
  const Icon = ICONS[icon];

  return (
    <div className="relative mx-auto aspect-[350/246] w-full max-w-[350px] text-foreground">
      <svg
        role="img"
        aria-label={label}
        viewBox="0 0 350 246"
        fill="none"
        strokeLinecap="round"
        className="absolute inset-0 size-full"
      >
        <path d={arcPath(BIG, 1)} strokeWidth={16} className="stroke-track" />
        {/* Last category first: each arc covers the start of the next one, so joins stay smooth. */}
        {CATEGORIES.map((category, i) => (
          <path
            key={category}
            d={arcs[i]}
            strokeWidth={16}
            className={CATEGORY_COLORS[category].stroke}
          />
        )).reverse()}
        {sky && (
          <>
            <path d={sky.day} strokeWidth={4} className="stroke-day" />
            <path
              d={sky.nightBefore}
              strokeWidth={4}
              className="stroke-night"
            />
            <path d={sky.nightAfter} strokeWidth={4} className="stroke-night" />
          </>
        )}
        {dot && (
          <circle
            cx={dot[0]}
            cy={dot[1]}
            r={6}
            strokeWidth={3}
            className="fill-foreground stroke-background"
          />
        )}
      </svg>
      <div
        aria-hidden
        className="absolute top-[33.3%] left-[21.4%] w-[57.2%] text-center"
      >
        <ClockDuration
          minutes={total}
          unitClassName="text-[19px]"
          className="font-display text-[40px] leading-[50px] font-semibold"
        />
        <p className="text-[15px] leading-[22px] font-semibold text-muted-foreground">
          {sub}
        </p>
      </div>
      <span
        aria-hidden
        className={cn(
          "absolute top-[83.7%] left-1/2 flex size-10 -translate-x-1/2 items-center justify-center rounded-full bg-foreground text-background",
        )}
      >
        <Icon size={24} strokeWidth={2.2} />
      </span>
    </div>
  );
};
