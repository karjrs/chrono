import { cn } from "@utils/helpers/cn";
import type { CalendarCellProps } from "./types";

// Drawn in a 44-unit box, so a month's 72 px cell is the same drawing scaled.
const C = 22;

export const CalendarCell = ({
  text,
  label,
  at,
  big,
  part = 0,
  tone = "var(--done)",
  split,
  parts = [],
  on,
  band,
  today,
  off,
  out,
  tab,
  onPick,
}: CalendarCellProps) => {
  const lit = on || band;
  const inside = split && lit;
  const blank = inside && off;
  const r = big ? 19 : 14.5;
  const stroke = big ? 2.6 : 3;
  const round = 2 * Math.PI * r;
  const fill = Math.min(0.9999, part);
  const angle = 2 * Math.PI * fill - Math.PI / 2;
  const back = blank
    ? undefined
    : band
      ? split
        ? "var(--pick, var(--sel))"
        : undefined
      : on
        ? "var(--pick, var(--sel))"
        : today
          ? "var(--muted)"
          : undefined;
  const ring = parts.filter((value) => value.share > 0);
  let from = 0;

  return (
    <button
      type="button"
      tabIndex={tab ? 0 : -1}
      data-at={at}
      data-focus={tab ? "1" : undefined}
      aria-label={label}
      aria-pressed={!!on}
      disabled={off}
      onClick={onPick}
      className={cn(
        "relative rounded-full outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
        big ? "size-18 text-body" : "size-11 text-sm",
        lit && !blank ? "text-pick-foreground" : "text-foreground",
        lit || today ? "font-bold" : "font-medium",
        off
          ? band
            ? "opacity-60"
            : "opacity-40"
          : out && !lit && "opacity-50",
      )}
    >
      <svg
        aria-hidden
        viewBox="0 0 44 44"
        fill="none"
        className="absolute inset-0 size-full"
      >
        {back && (
          <circle
            cx={C}
            cy={C}
            r={inside ? (big ? 15.9 : 11.5) : big ? C : 19}
            style={{ fill: back }}
          />
        )}
        {split
          ? ring.map((value) => {
              const start = from;
              from = Math.min(1, from + value.share);
              return (
                <circle
                  key={value.color}
                  cx={C}
                  cy={C}
                  r={r}
                  strokeWidth={stroke}
                  strokeDasharray={`${(from - start) * round} ${round}`}
                  strokeDashoffset={-start * round}
                  transform={`rotate(-90 ${C} ${C})`}
                  style={{ stroke: value.color }}
                />
              );
            })
          : fill > 0 && (
              <>
                {!off && !lit && (
                  <circle
                    cx={C}
                    cy={C}
                    r={r}
                    strokeWidth={stroke}
                    className="stroke-track"
                  />
                )}
                <path
                  d={`M${C} ${C - r}A${r} ${r} 0 ${fill > 0.5 ? 1 : 0} 1 ${(C + r * Math.cos(angle)).toFixed(2)} ${(C + r * Math.sin(angle)).toFixed(2)}`}
                  strokeWidth={stroke}
                  strokeLinecap="round"
                  style={{
                    stroke: lit
                      ? "var(--pick-ink, var(--sel-foreground))"
                      : tone,
                  }}
                />
              </>
            )}
      </svg>
      <span className="relative">{text}</span>
    </button>
  );
};
