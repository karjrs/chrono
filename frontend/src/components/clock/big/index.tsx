import { arcPath, arcPoint, skyArcs, stackArcs } from "@utils/helpers/arc";
import { BIG, SKY } from "@utils/helpers/arc/consts";
import { cn } from "@utils/helpers/cn";
import { ClockDuration } from "../duration";
import { ClockHourDot } from "../hourDot";
import type { ClockBigProps } from "./types";

export const ClockBig = ({
  categories,
  minutes,
  cap,
  total,
  sub,
  label,
  icon: Icon,
  sun,
  now,
  full,
  tone,
}: ClockBigProps) => {
  const arcs = stackArcs(BIG, minutes, cap);
  const sky = sun && skyArcs(sun);
  const dot =
    now === undefined ? undefined : arcPoint(SKY, now / 1440).split(" ");

  return (
    <div className="relative mx-auto aspect-[350/246] w-full max-w-87.5 text-foreground">
      <div
        aria-hidden
        style={{
          background: tone
            ? `color-mix(in srgb, var(--cat-${tone}) var(--goal-on-${tone}), var(--card))`
            : "var(--done)",
        }}
        className={cn(
          "absolute top-[14.6%] left-[26%] h-[68.3%] w-[48%] rounded-full opacity-0 transition-opacity duration-420 motion-reduce:transition-none",
          full && "opacity-100",
        )}
      />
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
        {categories
          .map((category, i) => (
            <path
              key={category}
              d={arcs[i]}
              strokeWidth={16}
              style={{ stroke: `var(--cat-${category})` }}
            />
          ))
          .reverse()}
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
      </svg>
      {dot && sun && now !== undefined && (
        <ClockHourDot
          night={now < sun[0] || now >= sun[1]}
          style={{
            left: `${(Number(dot[0]) / 350) * 100}%`,
            top: `${(Number(dot[1]) / 246) * 100}%`,
          }}
          className="-translate-x-1/2 -translate-y-1/2"
        />
      )}
      <div
        aria-hidden
        className={cn(
          "absolute top-[33.3%] left-[21.4%] w-[57.2%] text-center",
          full && !tone && "text-done-foreground",
        )}
      >
        <ClockDuration
          minutes={total}
          unitClassName="text-unit"
          className="font-display text-clock leading-12.5 font-semibold"
        />
        <p
          className={cn(
            "text-body leading-5.5 font-semibold",
            !full && "text-muted-foreground",
          )}
        >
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
