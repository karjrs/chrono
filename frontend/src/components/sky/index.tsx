import { cn } from "@utils/helpers/cn";
import { useEffect, useRef } from "react";
import { BAR_AFTER, CLOUD, CLOUDS, HILLS, STARS } from "./consts";
import type { SkySceneProps } from "./types";

// The landscape behind the big clock, coloured by the --sky-* variables of
// the screen. 500 wide and centred, never scaled: it fits 320 to 480.
// shortcut: the sky starts at the top of the screen, not under a notch's
// status bar; offset it by env(safe-area-inset-top) if that shows on a phone.
export const SkyScene = ({ part, bar, className }: SkySceneProps) => {
  const sky = useRef<HTMLDivElement>(null);

  // The screen re-renders on every change of the sky (and each minute).
  useEffect(() => {
    if (!bar) return;
    const timer = window.setTimeout(() => {
      const top = sky.current
        ? getComputedStyle(sky.current).getPropertyValue("--sky-top").trim()
        : "";
      if (!top) return;
      for (const meta of document.querySelectorAll<HTMLMetaElement>(
        'meta[name="theme-color"]',
      ))
        meta.content = top;
    }, BAR_AFTER);
    return () => window.clearTimeout(timer);
  });
  useEffect(() => {
    if (!bar) return;
    const metas = [
      ...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'),
    ];
    const was = metas.map((meta) => meta.content);
    return () => {
      metas.forEach((meta, i) => {
        meta.content = was[i];
      });
    };
  }, [bar]);

  return part === "sky" ? (
    <div
      ref={sky}
      aria-hidden
      style={{
        background:
          "linear-gradient(var(--sky-top) 0, var(--sky-mid) 190px, var(--sky-low) 335px, var(--sky-low) 400px, var(--background) 470px)",
      }}
      className={cn("pointer-events-none h-117.5 overflow-hidden", className)}
    >
      <svg
        viewBox="0 0 390 470"
        className="absolute top-0 left-1/2 h-117.5 w-97.5 -translate-x-1/2 overflow-visible"
      >
        {STARS.map((group, i) => (
          <g
            // biome-ignore lint/suspicious/noArrayIndexKey: three fixed groups
            key={i}
            style={{ fill: `var(--sky-star${i ? `-${i + 1}` : ""})` }}
          >
            {group.map(([cx, cy, r]) => (
              <circle key={`${cx} ${cy}`} cx={cx} cy={cy} r={r} />
            ))}
          </g>
        ))}
      </svg>
    </div>
  ) : (
    <div aria-hidden className={cn("pointer-events-none h-130", className)}>
      <div
        style={{
          background:
            "radial-gradient(circle at 195px 190px, transparent 113px, var(--sky-glow) 114px, color-mix(in srgb, var(--sky-glow) 40%, transparent) 145px, transparent 188px)",
        }}
        className="absolute -top-17.5 left-1/2 h-67.5 w-97.5 -translate-x-1/2"
      />
      <svg
        viewBox="0 0 390 120"
        style={{ fill: "var(--sky-cloud)" }}
        className="absolute top-0 left-1/2 h-30 w-97.5 -translate-x-1/2 overflow-visible"
      >
        {CLOUDS.map(({ transform, opacity }) => (
          <path
            key={transform}
            transform={transform}
            opacity={opacity}
            d={CLOUD}
          />
        ))}
      </svg>
      <svg
        viewBox="-55 0 500 520"
        style={{
          maskImage: "linear-gradient(#000 322px, transparent 470px)",
        }}
        className="absolute top-0 left-1/2 h-130 w-125 -translate-x-1/2"
      >
        {HILLS.map(({ part: hill, d }) => (
          <path key={hill} d={d} style={{ fill: `var(--sky-${hill})` }} />
        ))}
      </svg>
    </div>
  );
};
