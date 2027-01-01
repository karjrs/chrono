import { CategoryMark } from "@components/category/mark";
import {
  RadioGroup,
  RadioGroupItem,
} from "@components/common/inputs/radioGroup";
import { Stepper } from "@components/common/inputs/stepper";
import { Badge } from "@components/common/ui/badge";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useDaysText } from "@hooks/time/useDaysText";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { ChevronDown, ChevronUp, EyeOff, Pencil } from "lucide-react";
import { useTranslations } from "next-intl";
import { PLAN_MAX, PLAN_MIN, PLAN_STEP } from "../consts";
import { PlanDays } from "../days";
import type { PlanRowProps } from "./types";

export const PlanRow = ({
  category,
  rank,
  plan,
  weekStart,
  entryType,
  onEntryType,
  open,
  first,
  last,
  onToggle,
  onUp,
  onDown,
  onPlan,
  onHide,
  onEdit,
}: PlanRowProps) => {
  const t = useTranslations("plan.row");
  const name = useCategoryInfo().name(category);
  const days = useDaysText()(plan.days);
  const minutes = (value: number) =>
    onPlan({ minutes: value, days: plan.days });

  return (
    <li className="flex min-h-23 flex-wrap items-center rounded-row bg-card pr-2.5 pl-0.5 text-foreground shadow-lift">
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
      <button
        type="button"
        aria-label={t("toggle", { name, days })}
        aria-expanded={open}
        onClick={onToggle}
        className="min-h-19 min-w-0 flex-[1_1_--spacing(26.5)] rounded-field pl-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
      >
        <span className="mb-px flex items-center gap-1.25 text-sm leading-5 font-bold">
          <CategoryMark category={category} size={18} solid />
          <span className="truncate">{name}</span>
        </span>
        <span className="mb-0.75 flex items-center gap-1 text-xs leading-4.25 font-semibold whitespace-nowrap text-muted-foreground">
          {days}
          <Pencil aria-hidden size={13} />
        </span>
        <Badge>{t("priority", { rank })}</Badge>
      </button>
      <div className="ml-auto py-1.5">
        <Stepper
          value={formatMinutes(plan.minutes)}
          lessLabel={t("less", { name })}
          moreLabel={t("more", { name })}
          lessDisabled={plan.minutes <= PLAN_MIN}
          moreDisabled={plan.minutes >= PLAN_MAX}
          onLess={() => minutes(Math.max(PLAN_MIN, plan.minutes - PLAN_STEP))}
          onMore={() => minutes(Math.min(PLAN_MAX, plan.minutes + PLAN_STEP))}
        />
      </div>
      {open && (
        <div className="basis-full border-t border-track py-2 pl-2.5">
          <p className="mb-1 text-sm leading-5 font-semibold">{t("days")}</p>
          <PlanDays
            value={plan.days}
            weekStart={weekStart}
            onChange={(value) => onPlan({ minutes: plan.minutes, days: value })}
          />
          <div className="mt-2 grid grid-cols-[minmax(0,1fr)_minmax(0,--spacing(42.5))] items-center">
            <span className="text-sm leading-5 font-semibold">
              {t("entryType")}
            </span>
            <RadioGroup
              aria-label={t("entryTypeLabel", { name })}
              value={entryType}
              onValueChange={(value) => onEntryType(value as typeof entryType)}
            >
              {(["duration", "span"] as const).map((value) => (
                <RadioGroupItem key={value} value={value}>
                  {t(`entryTypes.${value}`)}
                </RadioGroupItem>
              ))}
            </RadioGroup>
          </div>
          <div className="mt-2 flex gap-5">
            <Button
              type="button"
              variant="ghost"
              onClick={onEdit}
              className="min-h-11 px-0 text-sm [&_svg:not([class*='size-'])]:size-4.5"
            >
              <Pencil aria-hidden />
              {t("edit")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              onClick={onHide}
              className="min-h-11 px-0 text-sm [&_svg:not([class*='size-'])]:size-4.5"
            >
              <EyeOff aria-hidden />
              {t("hide")}
            </Button>
          </div>
        </div>
      )}
    </li>
  );
};
