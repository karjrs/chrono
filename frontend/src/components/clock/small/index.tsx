import { CATEGORY_COLORS } from "@components/category/consts";
import { CategoryMark } from "@components/category/mark";
import { arcPath } from "@utils/helpers/arc";
import { NONE, SMALL } from "@utils/helpers/arc/consts";
import { ClockDuration } from "../duration";
import type { ClockSmallProps } from "./types";

// design/MalyZegar.dc.html (104 × 109). Decorative: the card around it names
// the category and reads out the numbers.
export const ClockSmall = ({
  category,
  minutes,
  goal,
  sub,
}: ClockSmallProps) => (
  <div aria-hidden className="relative h-[109px] w-[104px] text-foreground">
    <svg
      viewBox="0 0 104 109"
      fill="none"
      strokeLinecap="round"
      strokeWidth={8}
      className="absolute inset-0 size-full"
    >
      <path d={arcPath(SMALL, 1)} className="stroke-track" />
      <path
        d={minutes ? arcPath(SMALL, minutes / goal) : NONE}
        className={CATEGORY_COLORS[category].stroke}
      />
    </svg>
    <ClockDuration
      minutes={minutes}
      unitClassName="text-[11px]"
      className="absolute inset-x-0 top-[31px] gap-[3px] text-base leading-[22px] font-bold"
    />
    <p className="absolute inset-x-0 top-[52px] text-center text-[11px] leading-[15px] font-semibold whitespace-nowrap text-muted-foreground">
      {sub}
    </p>
    <CategoryMark
      category={category}
      size={26}
      solid
      className="absolute top-[83px] left-[39px]"
    />
  </div>
);
