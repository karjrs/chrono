import { CategoryMark } from "@components/category/mark";
import { useGlide } from "@hooks/motion/useGlide";
import { useTimeText } from "@hooks/time/useTimeText";
import { cn } from "@utils/helpers/cn";
import { aloud } from "@utils/helpers/formatMinutes";
import { useTranslations } from "next-intl";
import { type PointerEvent, useRef, useState } from "react";
import { ARC, R, ROUND, TURN_MIN } from "./consts";
import type { EntriesCardProps } from "./types";

// The sum of the results: its value and its percent, switched by a tap or a
// swipe. The clock and the bottom line stay put.
export const EntriesCard = ({
  parts,
  minutes,
  percent,
  valueText,
  percentText,
  note,
  names,
  onPercent,
  onPage,
}: EntriesCardProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("entries.card");
  const [shown, shownPercent, grow] = useGlide([minutes, percent, 1], true);
  const running = Math.round(shown) !== minutes;
  const value = running
    ? formatMinutes(Math.round(shown), true)
    : formatMinutes(minutes);
  const percentValue = `${Math.round(running ? shownPercent : percent) || "<1"}%`;
  const page = onPercent ? 1 : 0;
  const [dx, setDx] = useState<number>();
  const drag = useRef<{ x: number; y: number; moved: boolean }>(undefined);
  const moved = useRef(false);

  const down = (event: PointerEvent<HTMLButtonElement>) => {
    drag.current = { x: event.clientX, y: event.clientY, moved: false };
    moved.current = false;
  };
  const move = (event: PointerEvent<HTMLButtonElement>) => {
    const d = drag.current;
    if (!d) return;
    let x = event.clientX - d.x;
    if (!d.moved) {
      if (Math.abs(x) < 8 || Math.abs(x) < Math.abs(event.clientY - d.y))
        return;
      d.moved = true;
      moved.current = true;
      try {
        event.currentTarget.setPointerCapture(event.pointerId);
      } catch {}
    }
    // Past the last page it resists.
    if (page ? x < 0 : x > 0) x /= 4;
    setDx(x);
  };
  const up = () => {
    const d = drag.current;
    drag.current = undefined;
    if (!d?.moved) return;
    if (Math.abs(dx ?? 0) > TURN_MIN && (page ? (dx ?? 0) > 0 : (dx ?? 0) < 0))
      onPage(!onPercent);
    setDx(undefined);
  };

  const count = parts.length;
  const size = count === 1 ? 52 : count === 2 ? 32 : 26;
  let sum = 0;
  const arcs = parts.map(({ category, share }) => {
    sum += share;
    return {
      category,
      dash: `${(ARC * Math.min(1, sum) * grow).toFixed(1)} ${ROUND.toFixed(1)}`,
    };
  });

  return (
    <button
      type="button"
      aria-label={`${names}: ${aloud(formatMinutes(minutes))} ${valueText}, ${percentValue} ${percentText}. ${note}. ${t(page ? "show.value" : "show.percent")}`}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={() => {
        drag.current = undefined;
        setDx(undefined);
      }}
      onClick={() => {
        if (moved.current) {
          moved.current = false;
          return;
        }
        onPage(!onPercent);
      }}
      className="@container flex w-full touch-pan-y items-center gap-4 rounded-card bg-card px-4 py-3.5 text-left text-foreground shadow-lift outline-none select-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span
        aria-hidden
        className="relative flex size-22 shrink-0 items-center justify-center @xs:size-26"
      >
        <svg
          viewBox="0 0 104 104"
          fill="none"
          strokeLinecap="round"
          className="absolute inset-0 size-full rotate-120"
        >
          <circle
            cx={52}
            cy={52}
            r={R}
            strokeWidth={9}
            strokeDasharray={`${ARC.toFixed(1)} ${ROUND.toFixed(1)}`}
            className="stroke-track"
          />
          {arcs
            .map(({ category, dash }) => (
              <circle
                key={category}
                cx={52}
                cy={52}
                r={R}
                strokeWidth={9}
                strokeDasharray={dash}
                style={{ stroke: `var(--cat-${category})` }}
              />
            ))
            .reverse()}
        </svg>
        <span className="relative flex w-17 flex-wrap items-center justify-center gap-1">
          {parts.slice(0, count > 3 ? 2 : 3).map(({ category }) => (
            <CategoryMark
              key={category}
              category={category}
              size={size}
              solid
            />
          ))}
          {count > 3 && (
            <span className="size-6.5 rounded-full bg-muted text-center text-xs leading-6.5 font-bold">
              +{count - 2}
            </span>
          )}
        </span>
      </span>
      <span aria-hidden className="min-w-0 flex-1">
        <span className="block overflow-hidden">
          <span
            style={{
              transform: `translateX(calc(${-100 * page}% - ${20 * page - (dx ?? 0)}px))`,
            }}
            className={cn(
              "flex gap-5",
              dx === undefined && "transition-transform duration-300",
            )}
          >
            {[
              [value, valueText],
              [percentValue, percentText],
            ].map(([big, small]) => (
              <span key={small} className="w-full shrink-0">
                <span className="block font-display text-figure leading-8.5 font-semibold whitespace-nowrap tabular-nums @xs:text-title">
                  {big}
                </span>
                <span className="line-clamp-2 text-sm leading-5 font-semibold text-balance text-muted-foreground">
                  {small}
                </span>
              </span>
            ))}
          </span>
        </span>
        <span className="mt-0.5 block text-sm leading-5 font-semibold text-balance">
          {note}
        </span>
        <span className="mt-2.25 flex gap-1.25">
          {[0, 1].map((i) => (
            <span
              key={i}
              className={cn(
                "h-1.5 rounded-full transition-[width] duration-300",
                i === page ? "w-4.5 bg-foreground" : "w-1.5 bg-track",
              )}
            />
          ))}
        </span>
      </span>
    </button>
  );
};
