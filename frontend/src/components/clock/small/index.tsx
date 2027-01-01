import { CategoryMark } from "@components/category/mark";
import { useGlide } from "@hooks/motion/useGlide";
import { useGrow } from "@hooks/motion/useGrow";
import { arcPath } from "@utils/helpers/arc";
import { NONE, SMALL } from "@utils/helpers/arc/consts";
import { cn } from "@utils/helpers/cn";
import { ClockDuration } from "../duration";
import type { ClockSmallProps } from "./types";

export const ClockSmall = ({
  category,
  icon,
  minutes,
  goal,
  sub,
}: ClockSmallProps) => {
  const reached = goal > 0 && minutes >= goal;
  const [seen] = useGlide([minutes], useGrow());
  const shown = Math.round(seen);

  return (
    <div aria-hidden className="relative h-27.25 w-26 text-foreground">
      <svg
        viewBox="0 0 104 109"
        fill="none"
        strokeLinecap="round"
        strokeWidth={8}
        className="absolute inset-0 size-full"
      >
        <circle
          cx={52}
          cy={50}
          r={37}
          style={{
            fill: `color-mix(in srgb, var(--cat-${category}) var(--goal-${category}), var(--card))`,
          }}
          className={cn(
            "stroke-none opacity-0 transition-opacity duration-420 motion-reduce:transition-none",
            reached && "opacity-100",
          )}
        />
        <path d={arcPath(SMALL, 1)} className="stroke-track" />
        <path
          d={seen ? arcPath(SMALL, seen / goal) : NONE}
          style={{ stroke: `var(--cat-${category})` }}
        />
      </svg>
      <ClockDuration
        minutes={shown}
        running={shown !== minutes}
        unitClassName="text-2xs"
        className="absolute inset-x-0 top-7.75 gap-0.75 text-base leading-5.5 font-bold"
      />
      <p
        className={cn(
          "absolute inset-x-0 top-13 text-center text-2xs leading-3.75 font-semibold whitespace-nowrap",
          !reached && "text-muted-foreground",
        )}
      >
        {sub}
      </p>
      <CategoryMark
        category={category}
        icon={icon}
        size={26}
        solid
        className="absolute top-20.75 left-9.75"
      />
    </div>
  );
};
