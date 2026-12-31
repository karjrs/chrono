import { CategoryMark } from "@components/category/mark";
import { Stepper } from "@components/common/inputs/stepper";
import { PLAN_MAX, PLAN_MIN, PLAN_STEP } from "@components/plan/consts";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { useTranslations } from "next-intl";
import type { StartRowProps } from "./types";

export const StartRow = ({ category, plan, onPlan }: StartRowProps) => {
  const t = useTranslations("plan.row");
  const name = useCategoryInfo().name(category);

  return (
    <li className="flex min-h-15 flex-wrap items-center gap-x-2.5 rounded-row bg-card p-2 shadow-lift">
      <CategoryMark category={category} />
      <span className="flex-[1_1_--spacing(22.5)] text-body leading-5.5 font-bold">
        {name}
      </span>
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
    </li>
  );
};
