import { AccountRow } from "@components/account/row";
import { Segmented, SegmentedItem } from "@components/common/inputs/segmented";
import { BottomSheet } from "@components/common/ui/bottomSheet";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useDaysText } from "@hooks/time/useDaysText";
import { useTimeText } from "@hooks/time/useTimeText";
import { useEntries } from "@services/entries";
import { dayTotals } from "@utils/helpers/calendar";
import { pickVars } from "@utils/helpers/categoryVars";
import { aloud } from "@utils/helpers/formatMinutes";
import { fromLocalDate, shiftDay } from "@utils/helpers/localDate";
import { pastDays, weekdayOf } from "@utils/helpers/periodPlan";
import {
  ChevronDown,
  ChevronUp,
  Clock,
  EyeOff,
  GripVertical,
  Minus,
  Pencil,
  Plus,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { PLAN_MAX, PLAN_MIN, PLAN_STEP } from "../consts";
import { PlanDays } from "../days";
import { PlanWeek } from "../week";
import type { PlanSheetProps } from "./types";

export const PlanSheet = ({
  open,
  onClose,
  category,
  plan,
  plans,
  today,
  rank,
  of,
  weekStart,
  entryType,
  onEntryType,
  onPlan,
  onUp,
  onDown,
  onEdit,
  onHide,
}: PlanSheetProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("plan.sheet");
  const tDays = useTranslations("common.weekdays");
  const daysText = useDaysText();
  const name = useCategoryInfo().name(category ?? "");
  const entries = useEntries({ from: shiftDay(today, -6), to: today }, open);
  const past = category
    ? pastDays(dayTotals(entries.data ?? []), plans, category, today)
    : [];
  const sum = formatMinutes(
    past.reduce((total, day) => total + day.minutes, 0),
  );
  const minutes = (value: number) =>
    plan && onPlan({ minutes: value, days: plan.days });

  return (
    <BottomSheet open={open} onClose={onClose} heading={name} sub={t("sub")}>
      {category && plan && (
        <div
          style={pickVars(category)}
          className="flex flex-col gap-4 text-foreground"
        >
          <div className="mt-2.5 flex items-center justify-between rounded-card bg-card p-2 shadow-lift">
            <Button
              type="button"
              variant="soft"
              size="icon"
              aria-label={t("less", { name })}
              disabled={plan.minutes <= PLAN_MIN}
              onClick={() =>
                minutes(Math.max(PLAN_MIN, plan.minutes - PLAN_STEP))
              }
            >
              <Minus size={18} strokeWidth={2.4} aria-hidden />
            </Button>
            <output aria-live="polite" className="text-center">
              <span className="block font-display text-2xl leading-7.5 font-semibold">
                {formatMinutes(plan.minutes)}
              </span>
              <span className="block text-note leading-4.5 font-medium text-muted-foreground">
                {daysText(plan.days)}
              </span>
            </output>
            <Button
              type="button"
              variant="soft"
              size="icon"
              aria-label={t("more", { name })}
              disabled={plan.minutes >= PLAN_MAX}
              onClick={() =>
                minutes(Math.min(PLAN_MAX, plan.minutes + PLAN_STEP))
              }
            >
              <Plus size={18} strokeWidth={2.4} aria-hidden />
            </Button>
          </div>

          <div>
            <p className="mb-2 text-sm leading-5 font-semibold text-muted-foreground">
              {t("days")}
            </p>
            <PlanDays
              value={plan.days}
              weekStart={weekStart}
              onChange={(days) => onPlan({ minutes: plan.minutes, days })}
            />
          </div>

          <div className="rounded-row bg-card px-4 py-1.5 shadow-lift">
            <div className="flex min-h-13 items-center gap-3.5 text-body leading-5 font-bold">
              <GripVertical aria-hidden size={20} />
              <span className="flex-1">{t("priority")}</span>
              <span
                aria-live="polite"
                className="text-sm font-semibold text-muted-foreground"
              >
                {t("rank", { rank, of })}
              </span>
              <span className="-mr-2.5 flex">
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  aria-label={t("up", { name })}
                  disabled={rank === 1}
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
                  disabled={rank === of}
                  onClick={onDown}
                  className="disabled:opacity-25"
                >
                  <ChevronDown aria-hidden size={18} strokeWidth={2.6} />
                </Button>
              </span>
            </div>
            <div className="flex min-h-13 items-center gap-3.5 text-body leading-5 font-bold">
              <Clock aria-hidden size={20} />
              <span className="flex-1">{t("entryType")}</span>
              <Segmented
                aria-label={t("entryTypeLabel")}
                value={entryType}
                onValueChange={(value) =>
                  onEntryType(value as typeof entryType)
                }
                className="-mr-1.5 w-42.5"
              >
                {(["duration", "span"] as const).map((value) => (
                  <SegmentedItem key={value} value={value}>
                    {t(`entryTypes.${value}`)}
                  </SegmentedItem>
                ))}
              </Segmented>
            </div>
            <AccountRow onClick={onEdit} Icon={Pencil} label={t("edit")} />
            <AccountRow
              onClick={onHide}
              Icon={EyeOff}
              label={t("hide")}
              plain
            />
          </div>

          <section className="-mx-5 mt-0.5 border-t border-track px-5 pt-4">
            <div className="mb-2.5 flex items-baseline justify-between gap-3 text-sm leading-5 font-semibold">
              <h3 className="text-muted-foreground">{t("past")}</h3>
              <span>{sum}</span>
            </div>
            <div role="img" aria-label={aloud(t("pastLabel", { sum }))}>
              <PlanWeek
                category={category}
                days={past.map((day, i) => ({
                  key: day.date,
                  text: String(fromLocalDate(day.date).getDate()),
                  under:
                    i === 6
                      ? t("today")
                      : tDays(`short.${weekdayOf(day.date)}`),
                  today: i === 6,
                  part: day.part,
                }))}
              />
            </div>
          </section>
        </div>
      )}
    </BottomSheet>
  );
};
