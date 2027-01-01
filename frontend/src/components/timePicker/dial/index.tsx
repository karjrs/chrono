"use client";

import { cn } from "@utils/helpers/cn";
import {
  dialDigit,
  grabAt,
  grabMove,
  lengthOf,
} from "@utils/helpers/timeRange";
import { DAY, LAP } from "@utils/helpers/timeRange/consts";
import type { TimeGrab } from "@utils/helpers/timeRange/types";
import { type PointerEvent, useRef } from "react";
import { C, CORE, RING } from "./consts";
import type { TimePickerDialProps } from "./types";

// 12 hours a lap, clockwise; zero at the bottom for a duration, at the top
// for two hours, as on a clock.
export const TimePickerDial = ({
  value,
  one,
  category,
  onChange,
  onHold,
  held,
  total,
  note,
}: TimePickerDialProps) => {
  const box = useRef<HTMLDivElement>(null);
  const grab = useRef<TimeGrab | null>(null);
  const zero = one ? 90 : -90;
  const len = lengthOf(value, one);
  const color = `var(--cat-${category})`;

  const at = (minute: number, r: number) => {
    const angle = (((minute / LAP) * 360 + zero) * Math.PI) / 180;
    return [C + r * Math.cos(angle), C + r * Math.sin(angle)] as const;
  };
  const xy = (minute: number, r: number) =>
    at(minute, r)
      .map((n) => n.toFixed(2))
      .join(" ");
  const arc =
    len % LAP
      ? `M${xy(value.from, RING)} A${RING} ${RING} 0 ${len % LAP > LAP / 2 ? 1 : 0} 1 ${xy(value.from + (len % LAP), RING)}`
      : "";
  const lap =
    len === DAY
      ? color
      : len >= LAP
        ? `color-mix(in srgb, ${color} 45%, var(--track))`
        : "var(--track)";
  const ticks = Array.from(
    { length: 60 },
    (_, i) => `M${xy(i * 12, 87)} L${xy(i * 12, i % 5 ? 84 : 81)}`,
  ).join("");

  // The dial minute (0–720) under the pointer and its distance from the middle.
  const spot = (e: PointerEvent) => {
    const rect = box.current?.getBoundingClientRect();
    if (!rect) return { minute: 0, r: 0 };
    const x = ((e.clientX - rect.left) / rect.width) * 248 - C;
    const y = ((e.clientY - rect.top) / rect.height) * 248 - C;
    const degrees = (Math.atan2(y, x) * 180) / Math.PI - zero + 720;
    return { minute: ((degrees % 360) / 360) * LAP, r: Math.hypot(x, y) };
  };
  const down = (e: PointerEvent<HTMLDivElement>) => {
    const { minute, r } = spot(e);
    if (r < CORE) return;
    const touched = grabAt(value, minute, one);
    grab.current = touched.grab;
    if (touched.grab.what === "from") onHold(true);
    if (touched.next.from !== value.from || touched.next.to !== value.to)
      onChange(touched.next);
    e.currentTarget.setPointerCapture?.(e.pointerId);
  };
  const move = (e: PointerEvent) => {
    if (!grab.current) return;
    const next = grabMove(grab.current, spot(e).minute, one);
    if (next && (next.from !== value.from || next.to !== value.to))
      onChange(next);
  };
  const up = () => {
    grab.current = null;
    if (held) onHold(false);
  };

  return (
    <div
      ref={box}
      onPointerDown={down}
      onPointerMove={move}
      onPointerUp={up}
      onPointerCancel={up}
      className="relative aspect-square w-full max-w-58 cursor-grab touch-none self-center select-none"
    >
      <svg aria-hidden viewBox="0 0 248 248" fill="none" className="size-full">
        <circle cx={C} cy={C} r={RING} stroke={lap} strokeWidth={30} />
        {arc && (
          <path d={arc} stroke={color} strokeWidth={30} strokeLinecap="round" />
        )}
        <path
          d={ticks}
          stroke="var(--tick)"
          strokeWidth={1.5}
          strokeLinecap="round"
        />
        {Array.from({ length: 12 }, (_, i) => {
          const [x, y] = at(i * 60, 70);
          const main = i % 3 === 0;
          return (
            <text
              // biome-ignore lint/suspicious/noArrayIndexKey: twelve fixed places
              key={i}
              x={x}
              y={y}
              textAnchor="middle"
              dominantBaseline="central"
              fontSize={main ? 14 : 12}
              fill={main ? "var(--foreground)" : "var(--muted-foreground)"}
              className="font-semibold"
            >
              {dialDigit(i, value, one, held)}
            </text>
          );
        })}
        {(one ? [value.to] : [value.from, value.to]).map((minute, i) => {
          const [x, y] = at(minute, RING);
          return (
            <circle
              // biome-ignore lint/suspicious/noArrayIndexKey: start and end
              key={i}
              cx={x}
              cy={y}
              r={12}
              fill="var(--card)"
            />
          );
        })}
      </svg>
      <div
        aria-live="polite"
        className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center text-center"
      >
        <span
          className={cn(
            "font-display leading-7.5 font-semibold tabular-nums",
            len % 60 ? (len > 600 ? "text-base" : "text-lg") : "text-2xl",
          )}
        >
          {total}
        </span>
        <span className="text-xs leading-4 font-semibold text-muted-foreground">
          {note}
        </span>
      </div>
    </div>
  );
};
