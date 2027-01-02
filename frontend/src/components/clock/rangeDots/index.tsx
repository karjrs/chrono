import { DOTS } from "./consts";
import type { RangeDotsProps } from "./types";

// Which range the big clock shows. Not buttons: the clock's icon names it.
export const RangeDots = ({ active, category }: RangeDotsProps) => (
  <svg
    aria-hidden
    viewBox="0 0 350 246"
    className="pointer-events-none absolute top-0 left-1/2 h-61.5 w-87.5 -translate-x-1/2 overflow-visible"
  >
    {DOTS.map(({ cx, cy }, i) => (
      <circle
        key={cy}
        cx={cx}
        cy={cy}
        r={3}
        style={{
          fill:
            i !== active
              ? "color-mix(in srgb, var(--foreground) 36%, transparent)"
              : category
                ? `color-mix(in srgb, var(--cat-${category}) 55%, var(--foreground))`
                : "var(--foreground)",
        }}
        className="transition-[fill] duration-420"
      />
    ))}
  </svg>
);
