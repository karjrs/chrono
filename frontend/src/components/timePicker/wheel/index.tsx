"use client";

import { calm } from "@utils/helpers/calm";
import { type KeyboardEvent, useEffect, useLayoutEffect, useRef } from "react";
import { REST_AFTER, ROW, TURN_TIME } from "./consts";
import type { TimePickerWheelProps, WheelMotion } from "./types";

const two = (value: number) => String(value).padStart(2, "0");

// The list repeated: it snaps back to the middle copy when it stops, so it
// turns round without an end.
export const TimePickerWheel = ({
  values,
  value,
  onChange,
  label,
  page,
  focus,
}: TimePickerWheelProps) => {
  const box = useRef<HTMLDivElement>(null);
  const count = values.length;
  const copies = count > 12 ? 3 : 15;
  const rows = count * copies;
  const mid = count * Math.floor(copies / 2);
  const latest = useRef({ value, onChange });
  useLayoutEffect(() => {
    latest.current = { value, onChange };
  });
  const alignRef = useRef<() => void>(() => {});
  const motion = useRef<WheelMotion>({
    raf: 0,
    timer: 0,
    set: null,
    busy: false,
    goal: null,
    dropped: 0,
    drag: null,
  });

  useLayoutEffect(() => {
    const el = box.current;
    if (!el) return;
    const k = motion.current;
    const index = () => Math.max(0, values.indexOf(latest.current.value));
    const place = (row: number) => {
      el.scrollTop = row * ROW;
      k.set = el.scrollTop;
    };
    const rest = () => {
      k.busy = false;
      k.goal = null;
      el.style.scrollSnapType = "";
      place(mid + index());
    };
    const tell = () => {
      const row = ((Math.round(el.scrollTop / ROW) % count) + count) % count;
      if (values[row] !== latest.current.value)
        latest.current.onChange(values[row]);
    };
    // A turn to `row`; a mouse throw changes the value on the way.
    const roll = (row: number, telling: boolean) => {
      if (k.raf && k.goal === row) return;
      cancelAnimationFrame(k.raf);
      k.goal = row;
      const from = el.scrollTop;
      const to = row * ROW;
      const start = performance.now();
      const time = calm()
        ? 0
        : telling
          ? 240 + Math.min(500, Math.abs(to - from))
          : TURN_TIME;
      el.style.scrollSnapType = "none";
      const step = () => {
        const t = time ? Math.min(1, (performance.now() - start) / time) : 1;
        el.scrollTop = from + (to - from) * (1 - (1 - t) ** 3);
        if (telling) tell();
        if (t < 1) k.raf = requestAnimationFrame(step);
        else {
          k.raf = 0;
          rest();
        }
      };
      k.raf = requestAnimationFrame(step);
    };
    // The nearest row with the value, so 23 to 0 turns one row.
    const align = () => {
      const at = el.scrollTop / ROW;
      const row = index() + count * Math.round((at - index()) / count);
      if (Math.abs(at - row) > 0.05 || k.raf)
        roll(Math.max(0, Math.min(rows - 1, row)), false);
    };
    alignRef.current = () => {
      if (!k.busy) align();
    };

    const onScroll = () => {
      if (k.raf || k.drag || Math.abs(el.scrollTop - (k.set ?? -9)) < 1.5)
        return;
      k.set = null;
      k.busy = true;
      tell();
      clearTimeout(k.timer);
      k.timer = window.setTimeout(rest, REST_AFTER);
    };
    const onDown = (e: PointerEvent) => {
      if (k.raf) {
        cancelAnimationFrame(k.raf);
        k.raf = 0;
        k.goal = null;
        el.style.scrollSnapType = "";
      }
      if (e.pointerType === "mouse" && e.button === 0)
        k.drag = {
          y: e.clientY,
          top: el.scrollTop,
          zoom: el.getBoundingClientRect().height / el.offsetHeight || 1,
          past: [],
          on: false,
        };
    };
    const onMove = (e: PointerEvent) => {
      const d = k.drag;
      if (!d) return;
      const dy = (e.clientY - d.y) / d.zoom;
      if (!d.on) {
        if (Math.abs(dy) < 4) return;
        d.on = true;
        k.busy = true;
        clearTimeout(k.timer);
        el.style.scrollSnapType = "none";
        el.setPointerCapture?.(e.pointerId);
      }
      let top = d.top - dy;
      const half = mid * ROW;
      const edge = (count * ROW) / 2;
      if (top < edge) {
        d.top += half;
        top += half;
      } else if (top > rows * ROW - edge) {
        d.top -= half;
        top -= half;
      }
      el.scrollTop = top;
      d.past = [...d.past.slice(-4), [e.timeStamp, dy]];
      tell();
    };
    const onUp = (e: PointerEvent) => {
      const d = k.drag;
      k.drag = null;
      if (!d?.on) return;
      k.dropped = Date.now();
      const [t0, y0] = d.past[0] ?? [0, 0];
      const [t1, y1] = d.past.at(-1) ?? [0, 0];
      const speed =
        e.timeStamp - t1 > 80 || t1 === t0 ? 0 : (y1 - y0) / (t1 - t0);
      roll(
        Math.max(
          1,
          Math.min(rows - 2, Math.round((el.scrollTop - speed * 220) / ROW)),
        ),
        true,
      );
    };
    // A release after a drag never picks the number under the pointer.
    const onClick = (e: MouseEvent) => {
      if (Date.now() - k.dropped < 200) {
        e.stopPropagation();
        e.preventDefault();
      }
    };

    rest();
    const settle = requestAnimationFrame(rest);
    el.addEventListener("scroll", onScroll, { passive: true });
    el.addEventListener("pointerdown", onDown);
    el.addEventListener("pointermove", onMove);
    el.addEventListener("pointerup", onUp);
    el.addEventListener("pointercancel", onUp);
    el.addEventListener("click", onClick, true);
    return () => {
      cancelAnimationFrame(settle);
      cancelAnimationFrame(k.raf);
      clearTimeout(k.timer);
      el.removeEventListener("scroll", onScroll);
      el.removeEventListener("pointerdown", onDown);
      el.removeEventListener("pointermove", onMove);
      el.removeEventListener("pointerup", onUp);
      el.removeEventListener("pointercancel", onUp);
      el.removeEventListener("click", onClick, true);
    };
  }, [values, count, rows, mid]);

  // A change from the dial, a key or a tap turns the wheel to it.
  useEffect(() => {
    if (values.includes(value)) alignRef.current();
  }, [value, values]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: on opening only
  useEffect(() => {
    if (focus) box.current?.focus({ preventScroll: true });
  }, []);

  const at = Math.max(0, values.indexOf(value));
  const key = (e: KeyboardEvent) => {
    const by = { ArrowUp: 1, ArrowDown: -1, PageUp: page, PageDown: -page }[
      e.key
    ];
    if (!by) return;
    e.preventDefault();
    onChange(values[(((at + by) % count) + count) % count]);
  };

  return (
    <div
      ref={box}
      role="spinbutton"
      tabIndex={0}
      data-focus={focus ? "1" : undefined}
      aria-label={label}
      aria-valuemin={values[0]}
      aria-valuemax={values[count - 1]}
      aria-valuenow={value}
      aria-valuetext={two(value)}
      onKeyDown={key}
      className="no-scrollbar h-33 min-w-0 flex-1 snap-y snap-mandatory overflow-y-auto overscroll-contain rounded-tile py-11 text-center outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      {Array.from({ length: rows }, (_, row) => {
        const shown = values[row % count];
        return (
          // biome-ignore lint/a11y/useKeyWithClickEvents lint/a11y/noStaticElementInteractions: the wheel itself takes the keys
          <div
            // biome-ignore lint/suspicious/noArrayIndexKey: the rows repeat the list
            key={row}
            onClick={() => onChange(shown)}
            className="h-11 cursor-pointer snap-center"
          >
            {two(shown)}
          </div>
        );
      })}
    </div>
  );
};
