"use client";

import { CalendarSheet } from "@components/calendar/sheet";
import { ClockTape } from "@components/clock/tape";
import { Button } from "@components/common/ui/button";
import { SkyScene } from "@components/sky";
import { SWIPE_MIN } from "@components/today/consts";
import { useSettings } from "@services/settings";
import { shiftDay } from "@utils/helpers/localDate";
import { CalendarDays, ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { type CSSProperties, useRef, useState } from "react";
import type { DayTopProps } from "./types";

// The Plan's top: the date with its arrows stays put, a swipe on the clock
// changes the day; the landscape lies behind the clock.
export const DayTop = ({
  heading,
  sub,
  onStep,
  atEnd,
  calendar,
  clock,
}: DayTopProps) => {
  const t = useTranslations("today.range");
  const swipe = useRef<{ x: number; y: number }>(undefined);
  const [open, setOpen] = useState(false);
  const weekStart = useSettings().data?.weekStart ?? 1;

  return (
    <>
      <div className="flex flex-col gap-3">
        <div
          className="mx-auto grid w-full max-w-75.5 touch-pan-y grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center"
          onPointerDown={(event) => {
            swipe.current = { x: event.clientX, y: event.clientY };
          }}
          onPointerUp={(event) => {
            const start = swipe.current;
            swipe.current = undefined;
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return;
            if (dx > 0) onStep(-1);
            else if (!atEnd) onStep(1);
          }}
        >
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("previous.day")}
            onClick={() => onStep(-1)}
          >
            <ChevronLeft aria-hidden size={18} strokeWidth={2.4} />
          </Button>
          <h2 aria-live="polite" className="h-12 text-center">
            <button
              type="button"
              aria-label={t("change", { heading, sub })}
              onClick={() => setOpen(true)}
              className="flex h-12 w-full flex-col items-center justify-center rounded-field outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="relative font-display text-2xl leading-7 font-semibold">
                {heading}
                <CalendarDays
                  aria-hidden
                  size={18}
                  strokeWidth={2.2}
                  className="absolute top-1 left-full ml-1.5 text-muted-foreground"
                />
              </span>
              <span className="text-sm leading-5 font-semibold text-muted-foreground">
                {sub}
              </span>
            </button>
          </h2>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            aria-label={t("next.day")}
            disabled={atEnd}
            onClick={() => onStep(1)}
          >
            <ChevronRight aria-hidden size={18} strokeWidth={2.4} />
          </Button>
        </div>
        <div
          style={
            {
              "--track": "var(--sky-track)",
              "--day": "var(--day-sky)",
              "--night": "var(--night-sky)",
            } as CSSProperties
          }
          className="relative"
        >
          <SkyScene part="sky" bar className="fixed inset-x-0 top-0 -z-20" />
          <SkyScene part="land" className="absolute inset-x-0 top-0 -z-10" />
          <ClockTape
            keyOf={(step) => shiftDay(calendar.date, step)}
            render={(step) => clock(shiftDay(calendar.date, step))}
            onStep={onStep}
            atEnd={atEnd}
          />
        </div>
      </div>
      <CalendarSheet
        open={open}
        onClose={() => setOpen(false)}
        onPick={(pick) => pick.scope === "day" && calendar.onPick(pick.from)}
        level="day"
        dayOnly
        selected={calendar.date}
        today={calendar.today}
        future={calendar.future}
        weekStart={weekStart}
      />
    </>
  );
};
