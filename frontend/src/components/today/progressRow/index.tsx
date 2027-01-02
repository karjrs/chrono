import { CategoryMark } from "@components/category/mark";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useGlide } from "@hooks/motion/useGlide";
import { useGrow } from "@hooks/motion/useGrow";
import { useTimeText } from "@hooks/time/useTimeText";
import type { TodayProgressRowProps } from "./types";

export const TodayProgressRow = ({
  category,
  minutes,
  goal,
  sub,
  label,
  onPress,
}: TodayProgressRowProps) => {
  const formatMinutes = useTimeText();
  const name = useCategoryInfo().name(category);
  const [seen] = useGlide([minutes], useGrow());
  const part = goal > 0 ? Math.min(100, (seen / goal) * 100) : 0;

  return (
    <button
      type="button"
      aria-label={label}
      onClick={onPress}
      className="flex min-h-17 w-full items-center gap-3 rounded-row bg-card px-4 py-3.5 text-left text-foreground shadow-lift outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
    >
      <CategoryMark category={category} size={32} solid />
      <span className="block min-w-0 flex-1">
        <span className="mb-1.25 flex items-baseline justify-between gap-2 text-body leading-5 font-bold tabular-nums">
          <span className="truncate">{name}</span>
          <span className="whitespace-nowrap">
            {formatMinutes(Math.round(seen))}{" "}
            <span className="text-note font-medium text-muted-foreground">
              {sub}
            </span>
          </span>
        </span>
        <span className="block h-2 rounded-full bg-track">
          <span
            style={{
              width: `${part}%`,
              backgroundColor: `var(--cat-${category})`,
            }}
            className="block h-2 rounded-full"
          />
        </span>
      </span>
    </button>
  );
};
