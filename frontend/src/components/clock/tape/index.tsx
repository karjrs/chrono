import { calm } from "@utils/helpers/calm";
import { useLayoutEffect, useRef } from "react";
import {
  TAPE_EASE,
  TAPE_SHARE,
  TAPE_SLIDE,
  TAPE_SPEED,
  TAPE_START,
} from "./consts";
import type { ClockTapeProps, TapeStep } from "./types";

const STEPS: TapeStep[] = [-1, 0, 1];

// The clock on a strip with the days beside it: it follows the finger, and
// the next day's clock slides in already counted.
export const ClockTape = ({ keyOf, render, onStep, atEnd }: ClockTapeProps) => {
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    t: number;
    dx: number;
    on: boolean;
    id: number;
  }>(undefined);
  const draggedAt = useRef(0);
  const centre = keyOf(0);

  // The landed panel is now the middle one: back to rest without a jump.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the middle day changes
  useLayoutEffect(() => {
    if (strip.current) strip.current.style.transform = "";
  }, [centre]);

  const slide = (to: number, then?: () => void) => {
    const el = strip.current;
    if (!el) return;
    const from = el.style.transform || "translateX(0px)";
    const end = `translateX(${to}px)`;
    if (calm() || !el.animate) {
      el.style.transform = to ? end : "";
      then?.();
      return;
    }
    el.style.transform = end;
    el.animate([{ transform: from }, { transform: end }], {
      duration: TAPE_SLIDE,
      easing: TAPE_EASE,
    }).onfinish = () => {
      if (!to) el.style.transform = "";
      then?.();
    };
  };

  return (
    <div
      // Its own swipe: the screen around it leaves this zone alone.
      data-zone="tape"
      className="touch-pan-y overflow-hidden"
      onPointerDown={(event) => {
        if (event.pointerType === "mouse" && event.button !== 0) return;
        drag.current = {
          x: event.clientX,
          y: event.clientY,
          t: performance.now(),
          dx: 0,
          on: false,
          id: event.pointerId,
        };
      }}
      onPointerMove={(event) => {
        const d = drag.current;
        const el = strip.current;
        if (!d || !el || d.id !== event.pointerId) return;
        if (el.querySelector("[data-held]")) {
          drag.current = undefined;
          return;
        }
        const dx = event.clientX - d.x;
        const dy = event.clientY - d.y;
        if (!d.on) {
          if (Math.abs(dy) > TAPE_START && Math.abs(dy) > Math.abs(dx)) {
            drag.current = undefined;
            return;
          }
          if (Math.abs(dx) < TAPE_START) return;
          d.on = true;
          try {
            event.currentTarget.setPointerCapture(event.pointerId);
          } catch {}
        }
        // Into the future it only gives a little.
        d.dx = dx < 0 && atEnd ? dx / 4 : dx;
        el.style.transform = `translateX(${d.dx}px)`;
      }}
      onPointerUp={(event) => {
        const d = drag.current;
        drag.current = undefined;
        const el = strip.current;
        if (!d?.on || !el) return;
        draggedAt.current = Date.now();
        const width = el.parentElement?.offsetWidth ?? 1;
        const speed = (event.clientX - d.x) / (performance.now() - d.t);
        const step: 1 | -1 = d.dx < 0 ? 1 : -1;
        const far =
          Math.abs(d.dx) > width * TAPE_SHARE || Math.abs(speed) > TAPE_SPEED;
        if (far && !(step === 1 && atEnd))
          slide(-step * width, () => onStep(step));
        else slide(0);
      }}
      onPointerCancel={() => {
        if (drag.current?.on) slide(0);
        drag.current = undefined;
      }}
      // The tap that ends a swipe must not open anything.
      onClickCapture={(event) => {
        if (Date.now() - draggedAt.current < 300) {
          event.preventDefault();
          event.stopPropagation();
        }
      }}
    >
      <div ref={strip} className="relative">
        {STEPS.map((step) => (
          <div
            key={keyOf(step)}
            aria-hidden={step !== 0 || undefined}
            inert={step !== 0 || undefined}
            className={step === 0 ? "relative" : "absolute inset-y-0 w-full"}
            style={step === 0 ? undefined : { left: `${step * 100}%` }}
          >
            {render(step)}
          </div>
        ))}
      </div>
    </div>
  );
};
