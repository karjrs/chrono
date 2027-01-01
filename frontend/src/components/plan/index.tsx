"use client";

import { BottomNav } from "@components/bottomNav";
import { CATEGORY_COLORS } from "@components/category/consts";
import { CategoryMark } from "@components/category/mark";
import { CategorySheet } from "@components/categorySheet";
import type { CategorySheetState } from "@components/categorySheet/types";
import { ClockDay } from "@components/clock/day";
import { Button } from "@components/common/ui/button";
import { DayTop } from "@components/dayTop";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useNow } from "@hooks/time/useNow";
import { useRangeLabel } from "@hooks/time/useRangeLabel";
import { useSharedDay } from "@hooks/time/useSharedDay";
import type { Category } from "@services/entries/types";
import { usePlans } from "@services/plans";
import { useSetPlan } from "@services/plans/set";
import type { Plan as PlanTemplate } from "@services/plans/types";
import { useSettings } from "@services/settings";
import type { SettingsChanges } from "@services/settings/types";
import { useUpdateSettings } from "@services/settings/update";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { getPeriod, periodOffset } from "@utils/helpers/period";
import { planOn, weekdayOf } from "@utils/helpers/periodPlan";
import { Eye, Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { PlanRow } from "./row";

export const Plan = () => {
  const t = useTranslations("plan");
  const tErrors = useTranslations("errors");
  const tCommon = useTranslations("common");
  const tCategory = useTranslations("category");
  const now = useNow();
  const today = toLocalDate(now);
  const [date, setDate] = useSharedDay(today, true);
  const offset = periodOffset("day", now, fromLocalDate(date));
  const { heading, sub } = useRangeLabel()(
    "day",
    offset,
    getPeriod("day", fromLocalDate(date)),
  );
  const categories = useCategoryInfo();
  const settings = useSettings();
  const plans = usePlans();
  const updateSettings = useUpdateSettings();
  const setPlan = useSetPlan();
  const [open, setOpen] = useState<Category>();
  const [sheet, setSheet] = useState(CLOSED_SHEET);
  const [categorySheet, setCategorySheet] = useState<CategorySheetState>({
    open: false,
  });

  const onError = () => toast.error(tErrors("unexpected"));
  const save = (changes: SettingsChanges) =>
    updateSettings.mutate(changes, { onError });
  const order = settings.data?.order ?? [];
  const hidden = settings.data?.hidden ?? [];
  const visible = order.filter((category) => !hidden.includes(category));
  // The template in force today, shown for every day, past ones too.
  const current = (category: Category) =>
    planOn(plans.data ?? [], category, today);
  const planned = categories.ids.map((category) => {
    const plan = current(category);
    return visible.includes(category) && plan?.days.includes(weekdayOf(date))
      ? plan.minutes
      : 0;
  });
  const total = planned.reduce((sum, value) => sum + value, 0);
  const move = (a: Category, b: Category) => {
    const next = [...order];
    const [from, to] = [next.indexOf(a), next.indexOf(b)];
    [next[from], next[to]] = [next[to], next[from]];
    save({ order: next });
  };
  const change = (
    category: Category,
    { minutes, days }: Pick<PlanTemplate, "minutes" | "days">,
  ) => {
    if (!days.length) return toast.info(t("oneDay"));
    setPlan.mutate(
      { category, from: today, minutes, days: [...days].sort((a, b) => a - b) },
      { onError },
    );
  };
  const addCategory = () =>
    categories.ids.length >= CATEGORY_COLORS.length
      ? toast.info(tCategory("full", { max: CATEGORY_COLORS.length }))
      : setCategorySheet({ open: true });
  const hide = (category: Category) => {
    if (visible.length === 1) return toast.info(t("oneCategory"));
    setOpen(undefined);
    save({ hidden: [...hidden, category] });
  };

  return (
    <>
      <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-2.5 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]">
        <Header title={tCommon("nav.plan")} />

        <DayTop
          heading={heading}
          sub={sub}
          onStep={(step) => setDate(shiftDay(date, step))}
          atEnd={false}
        >
          <ClockDay
            date={date}
            now={now}
            categories={categories.ids}
            minutes={planned}
            sub={total >= 24 * 60 ? t("clock.whole") : t("clock.planned")}
            label={t("clock.label", { total: formatMinutes(total) })}
          />
        </DayTop>

        {(settings.isPending || plans.isPending) && (
          <p className="text-center text-muted-foreground">{t("loading")}</p>
        )}
        {(settings.isError || plans.isError) && (
          <p role="alert" className="text-center text-destructive">
            {t("loadError")}
          </p>
        )}
        {settings.isSuccess && plans.isSuccess && (
          <>
            <h2 className="text-sm leading-5 font-semibold text-muted-foreground">
              {t("categories")}
            </h2>
            <ol className="flex flex-col gap-2.5">
              {visible.map((category, i) => {
                const plan = current(category);
                return (
                  plan && (
                    <PlanRow
                      key={category}
                      category={category}
                      rank={i + 1}
                      plan={plan}
                      weekStart={settings.data.weekStart}
                      entryType={
                        settings.data.entryType[category] ?? "duration"
                      }
                      onEntryType={(type) =>
                        save({
                          entryType: {
                            ...settings.data.entryType,
                            [category]: type,
                          },
                        })
                      }
                      open={open === category}
                      first={i === 0}
                      last={i === visible.length - 1}
                      onToggle={() =>
                        setOpen(open === category ? undefined : category)
                      }
                      onUp={() => move(category, visible[i - 1])}
                      onDown={() => move(category, visible[i + 1])}
                      onPlan={(changes) => change(category, changes)}
                      onHide={() => hide(category)}
                      onEdit={() => {
                        setOpen(undefined);
                        setCategorySheet({ open: true, category });
                      }}
                    />
                  )
                );
              })}
            </ol>
            {hidden.length > 0 && (
              <>
                <h2 className="mt-2.5 text-sm leading-5 font-semibold text-muted-foreground">
                  {t("hiddenTitle")}
                </h2>
                <ul className="flex flex-col gap-2.5">
                  {order
                    .filter((category) => hidden.includes(category))
                    .map((category) => (
                      <li
                        key={category}
                        className="flex h-15 items-center gap-3 rounded-row bg-card pr-2 pl-3 shadow-lift"
                      >
                        <CategoryMark category={category} size={28} solid />
                        <span className="flex-1 text-body font-bold">
                          {categories.name(category)}
                        </span>
                        <Button
                          type="button"
                          variant="ghost"
                          aria-label={t("row.showLabel", {
                            name: categories.name(category),
                          })}
                          onClick={() =>
                            save({
                              hidden: hidden.filter(
                                (other) => other !== category,
                              ),
                            })
                          }
                          className="min-h-11 px-2.5 text-sm [&_svg:not([class*='size-'])]:size-4.5"
                        >
                          <Eye aria-hidden />
                          {t("row.show")}
                        </Button>
                      </li>
                    ))}
                </ul>
              </>
            )}
            <Button
              type="button"
              variant="secondary"
              className="mt-1.5"
              onClick={addCategory}
            >
              <Plus aria-hidden />
              {t("add")}
            </Button>
            <p className="px-3 py-1 text-center text-sm leading-5.25 font-medium text-pretty text-muted-foreground">
              {t("fromToday")}
            </p>
          </>
        )}
      </main>

      <BottomNav
        onAdd={() => setSheet({ open: true, category: sheet.category })}
      />
      <EntrySheet state={sheet} onStateChange={setSheet} date={today} />
      <CategorySheet
        state={categorySheet}
        onClose={() => setCategorySheet({ open: false })}
      />
    </>
  );
};
