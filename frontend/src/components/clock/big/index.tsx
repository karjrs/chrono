import { useGlide } from "@hooks/motion/useGlide";
import {
  arcHit,
  arcPath,
  arcPoint,
  arcSpot,
  skyArcs,
  stackArcs,
} from "@utils/helpers/arc";
import { BIG, SKY } from "@utils/helpers/arc/consts";
import { calm } from "@utils/helpers/calm";
import { cn } from "@utils/helpers/cn";
import type { LucideIcon } from "lucide-react";
import {
  type PointerEvent,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from "react";
import { ClockDuration } from "../duration";
import { ClockHourDot } from "../hourDot";
import {
  EASE,
  GROW_WINDOW,
  HOLD_INSIDE,
  HOLD_MOVE,
  HOLD_REACH,
  HOLD_WAIT,
  MIDNIGHT,
} from "./consts";
import type { ClockBigProps } from "./types";

// Only the clocks shown right after the app opens grow from zero; coming
// back from a preview or another tab they stand still.
let bornAt: number | undefined;

const ICON_ON = { opacity: 1, transform: "none" };
const iconOff = (turn: number) => ({
  opacity: 0,
  transform: `rotate(${turn}deg) scale(.4)`,
});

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
  parts,
  onPick,
  onIcon,
  iconLabel,
  onPress,
}: ClockBigProps) => {
  const [grow] = useState(() => {
    bornAt ??= Date.now();
    return Date.now() - bornAt < GROW_WINDOW;
  });
  const [held, setHeld] = useState<number | null>(null);
  const hold = parts && !tone ? held : null;
  const part = hold === null ? undefined : parts?.[hold];
  const heldId = part && hold !== null ? categories[hold] : undefined;
  const target = part ? part.minutes : total;
  const own = minutes.map((value) => value / cap);
  const [seen, ...shares] = useGlide([target, ...own], grow);
  // From 100 h on, whole hours count by the hour.
  const byHour = target >= 6000 && target % 60 === 0;
  const shown = byHour ? Math.round(seen / 60) * 60 : Math.round(seen);
  const arcs = stackArcs(BIG, shares, 1);
  const sky = sun && skyArcs(sun);
  const dot =
    now === undefined ? undefined : arcPoint(SKY, now / 1440).split(" ");
  const dotEl = useRef<HTMLSpanElement>(null);
  const lastNow = useRef(now);
  // Past midnight the dot goes round behind the icon, never across the gap.
  useLayoutEffect(() => {
    const before = lastNow.current;
    lastNow.current = now;
    if (before === undefined || now === undefined || now >= before || calm())
      return;
    const spot = (f: number) => {
      const [x, y] = arcPoint(SKY, f).split(" ").map(Number);
      return { left: `${(x / 350) * 100}%`, top: `${(y / 246) * 100}%` };
    };
    dotEl.current?.animate?.(
      [
        { ...spot(before / 1440), opacity: 1 },
        { ...spot(1), opacity: 0, offset: 0.45 },
        { ...spot(0), opacity: 0, offset: 0.55 },
        { ...spot(now / 1440), opacity: 1 },
      ],
      { duration: MIDNIGHT, easing: EASE },
    );
  }, [now]);
  const ShownIcon = part?.icon ?? Icon;
  const badgeId = tone ?? heldId;
  const dim = (color: string) =>
    part ? `color-mix(in srgb, ${color} 20%, var(--track))` : color;

  const box = useRef<HTMLDivElement>(null);
  const badge = useRef<HTMLSpanElement>(null);
  const oldEl = useRef<HTMLSpanElement>(null);
  const iconEl = useRef<HTMLSpanElement>(null);
  const subEl = useRef<HTMLParagraphElement>(null);
  const stop = useRef<() => void>(undefined);
  useEffect(() => () => stop.current?.(), []);

  // The old icon turns and fades while the new one comes in: 320 ms for a
  // held arc, 0.5 s for a new range or sunset.
  const [Old, setOld] = useState<LucideIcon>();
  const last = useRef({ icon: ShownIcon, hold });
  const turn = useRef(0);
  useLayoutEffect(() => {
    const was = last.current;
    last.current = { icon: ShownIcon, hold };
    if (was.hold !== hold && !calm())
      subEl.current?.animate?.(
        [{ opacity: 0, transform: "translateY(6px)" }, ICON_ON],
        { duration: 260, easing: EASE },
      );
    if (was.icon === ShownIcon) return;
    turn.current = was.hold === hold ? 500 : 320;
    setOld(() => was.icon);
  }, [ShownIcon, hold]);
  useLayoutEffect(() => {
    if (!Old || !turn.current || calm()) return;
    const timing = { duration: turn.current, easing: EASE };
    turn.current = 0;
    oldEl.current?.animate?.([ICON_ON, iconOff(70)], timing);
    iconEl.current?.animate?.([iconOff(-70), ICON_ON], timing);
  }, [Old]);

  // A short tap on an arc opens its category; held 250 ms it shows it in the
  // centre until the finger lifts. Moving first is a swipe.
  const onPointerDown = (event: PointerEvent<HTMLDivElement>) => {
    const el = box.current;
    if (!el || !parts || tone) return;
    if (event.pointerType === "mouse" && event.button !== 0) return;
    if ((event.target as Element).closest("button")) return;
    const spot = arcSpot(
      el.getBoundingClientRect(),
      event.clientX,
      event.clientY,
    );
    if (Math.abs(spot.r - BIG.r) > HOLD_REACH) return;
    const first = arcHit(own, spot.f);
    if (first === null) return;
    stop.current?.();
    const { clientX, clientY, pointerId } = event;
    let waiting = true;
    let holding = false;
    const timer = window.setTimeout(() => {
      waiting = false;
      holding = true;
      navigator.vibrate?.(10);
      try {
        el.setPointerCapture(pointerId);
      } catch {}
      setHeld(first);
    }, HOLD_WAIT);
    const move = (e: globalThis.PointerEvent) => {
      if (
        waiting &&
        Math.hypot(e.clientX - clientX, e.clientY - clientY) > HOLD_MOVE
      )
        return end();
      if (!holding) return;
      const at = arcSpot(el.getBoundingClientRect(), e.clientX, e.clientY);
      if (at.r < HOLD_INSIDE) return;
      const next = arcHit(own, at.f);
      if (next !== null) setHeld(next);
    };
    const up = (e: globalThis.PointerEvent) => {
      if (waiting && e.type === "pointerup") onPick?.(categories[first]);
      // A held finger never swipes the day away.
      if (holding) e.stopPropagation();
      end();
    };
    const noScroll = (e: TouchEvent) => {
      if (holding && e.cancelable) e.preventDefault();
    };
    const noMenu = (e: Event) => e.preventDefault();
    const end = () => {
      window.clearTimeout(timer);
      window.removeEventListener("pointermove", move, true);
      window.removeEventListener("pointerup", up, true);
      window.removeEventListener("pointercancel", up, true);
      el.removeEventListener("touchmove", noScroll);
      el.removeEventListener("contextmenu", noMenu);
      stop.current = undefined;
      if (holding) setHeld(null);
    };
    window.addEventListener("pointermove", move, true);
    window.addEventListener("pointerup", up, true);
    window.addEventListener("pointercancel", up, true);
    el.addEventListener("touchmove", noScroll, { passive: false });
    el.addEventListener("contextmenu", noMenu);
    stop.current = end;
  };

  const badgeNode = (
    <span
      ref={badge}
      aria-hidden
      style={
        badgeId
          ? {
              backgroundColor: `var(--cat-${badgeId})`,
              color: `var(--ink-${badgeId})`,
            }
          : undefined
      }
      className={cn(
        "relative flex size-10 items-center justify-center overflow-hidden rounded-full bg-foreground text-background",
        parts && "transition-colors duration-300",
      )}
    >
      {Old && (
        <span ref={oldEl} className="absolute flex opacity-0">
          <Old size={24} strokeWidth={2.2} />
        </span>
      )}
      <span ref={iconEl} className="flex">
        <ShownIcon size={24} strokeWidth={2.2} />
      </span>
    </span>
  );
  const iconPlace =
    "absolute top-[82.1%] left-1/2 flex size-12 -translate-x-1/2 items-center justify-center rounded-full";

  return (
    <div
      ref={box}
      onPointerDown={onPointerDown}
      // A held arc keeps the day from being swiped away.
      data-held={held === null ? undefined : ""}
      className={cn(
        "relative mx-auto aspect-[350/246] w-full max-w-87.5 text-foreground",
        parts && "select-none",
      )}
    >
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
              style={{ stroke: dim(`var(--cat-${category})`) }}
              className={cn(parts && "transition-[stroke] duration-300")}
            />
          ))
          .reverse()}
        {/* Dimmed arcs are solid colours: see-through ones would darken where the round ends overlap. */}
        {heldId && hold !== null && (
          <path
            d={arcs[hold]}
            strokeWidth={16}
            style={{ stroke: `var(--cat-${heldId})` }}
          />
        )}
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
          ref={dotEl}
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
          minutes={shown}
          running={!byHour && shown !== target}
          unitClassName="text-unit"
          className="font-display text-clock leading-12.5 font-semibold"
        />
        <p
          ref={subEl}
          style={
            heldId && !full
              ? {
                  color: `color-mix(in srgb, var(--cat-${heldId}) 55%, var(--foreground))`,
                }
              : undefined
          }
          className={cn(
            "text-body leading-5.5 font-semibold",
            !full && "text-muted-foreground",
            part && "font-bold",
          )}
        >
          {part ? part.name : sub}
        </p>
      </div>
      {onIcon ? (
        <button
          type="button"
          aria-label={iconLabel}
          onClick={() => {
            if (!calm())
              badge.current?.animate?.(
                [
                  { transform: "scale(1)" },
                  { transform: "scale(.86)" },
                  { transform: "scale(1)" },
                ],
                { duration: 260, easing: "ease-out" },
              );
            onIcon();
          }}
          className={cn(
            iconPlace,
            "outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
          )}
        >
          {badgeNode}
        </button>
      ) : (
        <span className={iconPlace}>{badgeNode}</span>
      )}
      {onPress && (
        <button
          type="button"
          aria-hidden
          tabIndex={-1}
          onClick={onPress}
          className="absolute top-[14.6%] left-[26%] h-[68.3%] w-[48%] rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
        />
      )}
    </div>
  );
};
