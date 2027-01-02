import { calm } from "@utils/helpers/calm";
import { useEffect, useLayoutEffect, useRef } from "react";
import {
  RANGE_BACK,
  RANGE_FLICK,
  RANGE_FLICK_MS,
  RANGE_GIVE,
  RANGE_GIVE_END,
  RANGE_PULL,
  RANGE_RADIUS,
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
export const ClockTape = ({
  keyOf,
  render,
  onStep,
  atEnd,
  range,
}: ClockTapeProps) => {
  const tape = useRef<HTMLDivElement>(null);
  const strip = useRef<HTMLDivElement>(null);
  const drag = useRef<{
    x: number;
    y: number;
    t: number;
    dx: number;
    on: boolean;
    id: number;
    // Started on the clock face at the top of the page: up and down change
    // the range, so the page must not scroll.
    ranged: boolean;
    vertical?: boolean;
  }>(undefined);
  const draggedAt = useRef(0);
  const centre = keyOf(0);

  // The landed panel is now the middle one: back to rest without a jump.
  // biome-ignore lint/correctness/useExhaustiveDependencies: runs when the middle day changes
  useLayoutEffect(() => {
    if (strip.current) strip.current.style.transform = "";
  }, [centre]);

  // Only for a gesture that can change the range: anything else scrolls.
  useEffect(() => {
    const el = tape.current;
    if (!el) return;
    const hold = (event: TouchEvent) => {
      if (drag.current?.ranged && event.cancelable) event.preventDefault();
    };
    el.addEventListener("touchmove", hold, { passive: false });
    return () => el.removeEventListener("touchmove", hold);
  }, []);

  // The clock is 350 wide, centred, its centre 120 from its top.
  const onFace = (x: number, y: number) => {
    const box = tape.current?.getBoundingClientRect();
    return (
      !!box &&
      Math.hypot(x - (box.left + box.width / 2), y - (box.top + 120)) <
        RANGE_RADIUS
    );
  };

  const settle = () => {
    const el = strip.current;
    if (!el) return;
    const from = el.style.transform;
    el.style.transform = "";
    if (!from || calm() || !el.animate) return;
    el.animate([{ transform: from }, { transform: "none" }], {
      duration: RANGE_BACK,
      easing: TAPE_EASE,
    });
  };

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
      ref={tape}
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
          ranged:
            !!range &&
            window.scrollY === 0 &&
            onFace(event.clientX, event.clientY),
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
        if (d.vertical) {
          const give = (dy < 0 ? range?.longer : range?.shorter)
            ? RANGE_GIVE
            : RANGE_GIVE_END;
          el.style.transform = `translateY(${Math.max(-give, Math.min(give, dy / 3))}px)`;
          return;
        }
        if (!d.on) {
          if (Math.abs(dy) > TAPE_START && Math.abs(dy) > Math.abs(dx)) {
            if (!d.ranged) {
              drag.current = undefined;
              return;
            }
            d.vertical = true;
            try {
              event.currentTarget.setPointerCapture(event.pointerId);
            } catch {}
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
        if (d?.vertical) {
          draggedAt.current = Date.now();
          settle();
          const dy = event.clientY - d.y;
          const quick =
            Math.abs(dy) >= RANGE_FLICK &&
            performance.now() - d.t < RANGE_FLICK_MS;
          const step: 1 | -1 = dy < 0 ? 1 : -1;
          if (
            (Math.abs(dy) >= RANGE_PULL || quick) &&
            (step === 1 ? range?.longer : range?.shorter)
          )
            range?.onStep(step);
          return;
        }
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
        if (drag.current?.vertical) settle();
        else if (drag.current?.on) slide(0);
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
