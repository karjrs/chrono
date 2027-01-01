import type { ClockBigProps } from "@components/clock/big/types";
import type { PeriodTotalsInput } from "@hooks/entries/usePeriodTotals/types";
import type { Category } from "@services/entries/types";

export type TodayClockProps = PeriodTotalsInput & {
  category?: Category;
  iconTap: Pick<ClockBigProps, "onIcon" | "iconLabel">;
  openCategory: (category: Category) => void;
  setEditing: (category: Category) => void;
  // Only the middle one morphs into a card; names must be unique.
  centre: boolean;
};
