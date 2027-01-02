import { CategoryMark } from "@components/category/mark";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useGlide } from "@hooks/motion/useGlide";
import { useGrow } from "@hooks/motion/useGrow";
import { useTimeText } from "@hooks/time/useTimeText";
import { cn } from "@utils/helpers/cn";
import type { TodayChartCardProps } from "./types";

export const TodayChartCard = ({
  category,
  bars,
  selected,
  label,
  onPress,
}: TodayChartCardProps) => {
  const formatMinutes = useTimeText();
  const name = useCategoryInfo().name(category);
  const most = Math.max(1, ...bars.map((bar) => bar.minutes));
  const [total, ...heights] = useGlide(
    [
      bars.reduce((sum, bar) => sum + bar.minutes, 0),
      ...bars.map((bar) => bar.minutes / most),
    ],
    useGrow(),
  );

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onPress}
      className="block w-full rounded-card bg-card px-4 pt-3.5 pb-3 text-left text-foreground shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <span className="flex items-center gap-2.5 text-body leading-5 font-bold">
        <CategoryMark category={category} size={26} solid />
        <span className="flex flex-1 justify-between gap-2">
          <span className="truncate">{name}</span>
          <span className="whitespace-nowrap tabular-nums">
            {formatMinutes(Math.round(total))}
          </span>
        </span>
      </span>
      <span aria-hidden className="mt-3 grid auto-cols-fr grid-flow-col gap-1">
        {bars.map((bar, i) => (
          <span
            // biome-ignore lint/suspicious/noArrayIndexKey: the bars of one chart never change order
            key={i}
            className="flex flex-col items-center gap-1"
          >
            <span className="flex h-16 w-full items-end justify-center">
              <span
                style={{
                  height: `max(calc(var(--spacing) * 0.75), ${heights[i] * 100}%)`,
                  backgroundColor: `var(--cat-${category})`,
                }}
                className={cn(
                  "w-full max-w-6 rounded-t-lg rounded-b-sm",
                  i !== selected && "opacity-40",
                )}
              />
            </span>
            <span
              className={cn(
                "text-xs leading-4 whitespace-nowrap",
                i === selected
                  ? "font-bold text-foreground"
                  : "font-medium text-muted-foreground",
              )}
            >
              {bar.label}
            </span>
          </span>
        ))}
      </span>
    </button>
  );
};
