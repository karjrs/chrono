import { useTimeText } from "@hooks/time/useTimeText";
import { cn } from "@utils/helpers/cn";
import { aloud } from "@utils/helpers/formatMinutes";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { CHART_FULL, CHART_HEADROOM, CHART_LABEL } from "./consts";
import type { TodayPreviewChartProps } from "./types";

export const TodayPreviewChart = ({
  category,
  title,
  bars,
  plan,
  selected,
}: TodayPreviewChartProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("today.preview");
  const [picked, setPicked] = useState(selected);
  const on = Math.min(picked, bars.length - 1);
  const top =
    Math.max(plan, ...bars.map((bar) => bar.minutes)) * CHART_HEADROOM || 1;
  const height = (minutes: number) => (CHART_FULL * minutes) / top;

  return (
    <fieldset
      aria-label={title}
      className="m-0 min-w-0 rounded-card border-0 bg-card px-4 pt-4.5 pb-3.5 text-foreground shadow-lift"
    >
      <div className="mb-3.5 flex items-baseline justify-between gap-2.5">
        <span className="text-body leading-5 font-bold">{title}</span>
        <span
          aria-live="polite"
          className="text-sm leading-5 font-semibold text-muted-foreground"
        >
          {`${bars[on].label}, ${formatMinutes(bars[on].minutes)}`}
        </span>
      </div>
      <div className="relative h-47.5">
        <div
          aria-hidden
          style={{ bottom: CHART_LABEL + height(plan) }}
          className="absolute inset-x-0 border-t-2 border-dashed border-line"
        />
        <div
          aria-hidden
          style={{ bottom: CHART_LABEL + height(plan) }}
          className="absolute right-0 pb-0.75 pl-1.5 text-xs leading-4 font-semibold text-muted-foreground"
        >
          {t("planLine", { time: formatMinutes(plan) })}
        </div>
        <div className="relative grid h-47.5 auto-cols-fr grid-flow-col gap-1">
          {bars.map((bar, i) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: the bars of one chart never change order
              key={i}
              type="button"
              aria-label={`${bar.label}, ${aloud(formatMinutes(bar.minutes))}`}
              aria-pressed={i === on}
              onClick={() => setPicked(i)}
              className={cn(
                "flex h-47.5 flex-col items-center justify-end gap-1.5 rounded-field text-note leading-5 outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                i === on ? "font-bold" : "font-medium",
              )}
            >
              <span
                style={{
                  height: Math.max(3, height(bar.minutes)),
                  backgroundColor: `var(--cat-${category})`,
                }}
                className={cn(
                  "w-full max-w-6 rounded-t-lg rounded-b-sm",
                  i !== on && "opacity-50",
                )}
              />
              {bar.label}
            </button>
          ))}
        </div>
      </div>
    </fieldset>
  );
};
