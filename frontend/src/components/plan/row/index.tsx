import { Stepper } from "@components/common/inputs/stepper";
import { Badge } from "@components/common/ui/badge";
import { Button } from "@components/common/ui/button";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { ChevronDown, ChevronUp } from "lucide-react";
import { useTranslations } from "next-intl";
import { PLAN_MAX, PLAN_MIN, PLAN_STEP } from "../consts";
import type { PlanRowProps } from "./types";

// design/WierszPlanu.dc.html: arrows move the priority, − + the daily plan.
export const PlanRow = ({
  category,
  rank,
  plan,
  daysPerWeek,
  first,
  last,
  onUp,
  onDown,
  onPlan,
}: PlanRowProps) => {
  const t = useTranslations("plan.row");
  const name = useTranslations("common.categories")(category);

  return (
    <li className="flex h-[92px] items-center rounded-row bg-card pr-2.5 pl-0.5 text-foreground shadow-lift">
      <div className="flex w-11 shrink-0 flex-col">
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("up", { name })}
          disabled={first}
          onClick={onUp}
          className="disabled:opacity-25"
        >
          <ChevronUp aria-hidden size={18} strokeWidth={2.6} />
        </Button>
        <Button
          type="button"
          variant="ghost"
          size="icon"
          aria-label={t("down", { name })}
          disabled={last}
          onClick={onDown}
          className="disabled:opacity-25"
        >
          <ChevronDown aria-hidden size={18} strokeWidth={2.6} />
        </Button>
      </div>
      <div className="min-w-0 flex-1 pl-1">
        <p className="text-[15px] leading-5 font-bold">{name}</p>
        <p className="mb-[3px] text-xs leading-[17px] font-semibold whitespace-nowrap text-muted-foreground">
          {t("days", { count: daysPerWeek })}
        </p>
        <Badge>{t("priority", { rank })}</Badge>
      </div>
      <Stepper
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
