import { CategoryMark } from "@components/category/mark";
import { Stepper } from "@components/common/inputs/stepper";
import { PLAN_MAX, PLAN_MIN, PLAN_STEP } from "@components/plan/consts";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useTimeText } from "@hooks/time/useTimeText";
import { cn } from "@utils/helpers/cn";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import type { StartRowProps } from "./types";

export const StartRow = ({
  category,
  plan,
  on,
  onFlip,
  onPlan,
}: StartRowProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("plan.sheet");
  const tStart = useTranslations("start");
  const name = useCategoryInfo().name(category);

  return (
    <li
      className={cn(
        "flex min-h-15 flex-wrap items-center gap-x-2.5 rounded-row p-2",
        on
          ? "bg-card shadow-lift"
          : "text-muted-foreground ring-1 ring-track ring-inset",
      )}
    >
      <button
        type="button"
        aria-pressed={on}
        onClick={onFlip}
        className="flex min-h-11 flex-[1_1_--spacing(33)] items-center gap-2.5 rounded-field text-left text-body leading-5.5 font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        {on ? (
          <CategoryMark category={category} solid />
        ) : (
          <span className="flex size-11 shrink-0 items-center justify-center rounded-full ring-1 ring-track ring-inset">
            <Plus aria-hidden size={18} />
          </span>
        )}
        {name}
      </button>
      {on ? (
        <Stepper
          className="ml-auto"
          value={formatMinutes(plan)}
          lessLabel={t("less", { name })}
          moreLabel={t("more", { name })}
          lessDisabled={plan <= PLAN_MIN}
          moreDisabled={plan >= PLAN_MAX}
          onLess={() => onPlan(Math.max(PLAN_MIN, plan - PLAN_STEP))}
          onMore={() => onPlan(Math.min(PLAN_MAX, plan + PLAN_STEP))}
        />
      ) : (
        <span className="ml-auto pr-2 text-sm font-semibold">
          {tStart("off")}
        </span>
      )}
    </li>
  );
};
