"use client";

import { Button } from "@components/common/ui/button";
import { SWIPE_MIN } from "@components/today/consts";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useTranslations } from "next-intl";
import { useRef } from "react";
import type { DayTopProps } from "./types";

// The same top in the Log and the Plan: the date with its arrows stays put,
// a swipe on the clock changes the day.
export const DayTop = ({
  heading,
  sub,
  onStep,
  atEnd,
  children,
}: DayTopProps) => {
  const t = useTranslations("today.range");
  const swipe = useRef<{ x: number; y: number }>(undefined);

  return (
    <div
      className="flex touch-pan-y flex-col gap-3"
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
      <div className="mx-auto grid w-full max-w-75.5 grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("previous.day")}
          onClick={() => onStep(-1)}
        >
          <ChevronLeft aria-hidden size={18} strokeWidth={2.4} />
        </Button>
        <h2
          aria-live="polite"
          className="flex h-12 flex-col justify-center text-center"
        >
          <span className="font-display text-2xl leading-7 font-semibold">
            {heading}
          </span>
          <span className="text-sm leading-5 font-semibold text-muted-foreground">
            {sub}
          </span>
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
      {children}
    </div>
  );
};
