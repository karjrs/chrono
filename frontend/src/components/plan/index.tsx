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
import { usePlace } from "@hooks/place/usePlace";
import { useNow } from "@hooks/time/useNow";
import { useRangeLabel } from "@hooks/time/useRangeLabel";
import { useSharedDay } from "@hooks/time/useSharedDay";
import { useTimeText } from "@hooks/time/useTimeText";
import type { Category } from "@services/entries/types";
import { usePlans } from "@services/plans";
import { useSetPlan } from "@services/plans/set";
import type { Plan as PlanTemplate } from "@services/plans/types";
import { useSettings } from "@services/settings";
import type { SettingsChanges } from "@services/settings/types";
import { useUpdateSettings } from "@services/settings/update";
import { aloud } from "@utils/helpers/formatMinutes";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { getPeriod, periodOffset } from "@utils/helpers/period";
import { planOn, weekdayOf } from "@utils/helpers/periodPlan";
import { skyAt, skyVars } from "@utils/helpers/sky";
import { ALL_SHOWN } from "@utils/helpers/sky/consts";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { Eye, Plus } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { type CSSProperties, useState } from "react";
import { toast } from "sonner";
import { PlanRow } from "./row";
import { PlanSheet } from "./sheet";

export const Plan = () => {
  const formatMinutes = useTimeText();
  const { coords } = usePlace();
  const t = useTranslations("plan");
  const tErrors = useTranslations("errors");
  const tCommon = useTranslations("common");
  const tCategory = useTranslations("category");
  const now = useNow();
  const today = toLocalDate(now);
  const sun = getSunTimes(now, coords);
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
  const params = useSearchParams();
  const [planSheet, setPlanSheet] = useState<{
    open: boolean;
    category?: Category;
  }>(() => {
    const category = params.get("cat") ?? undefined;
    return { open: !!category, category };
  });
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
  const plannedOn = (day: string) =>
    categories.ids.map((category) => {
      const plan = current(category);
      return visible.includes(category) && plan?.days.includes(weekdayOf(day))
        ? plan.minutes
        : 0;
    });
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
  const openPlan = (category: Category) => {
    if (visible.includes(category)) setPlanSheet({ open: true, category });
  };
  const closePlan = () => {
    setPlanSheet({ ...planSheet, open: false });
    if (params.has("cat")) window.history.replaceState(null, "", "/plan");
  };
  const hide = (category: Category) => {
    if (visible.length === 1) return toast.info(t("oneCategory"));
    closePlan();
    save({ hidden: [...hidden, category] });
    toast.success(t("hidden", { name: categories.name(category) }));
  };
  const shown = planSheet.category;
  const rank = shown ? visible.indexOf(shown) : -1;

  return (
    <>
      <main
        style={
          {
            ...skyVars(
              date === today
                ? skyAt(now.getHours() * 60 + now.getMinutes(), ...sun)
                : null,
              settings.data?.background ?? ALL_SHOWN,
            ),
            "--muted-foreground": "var(--muted-sky)",
          } as CSSProperties
        }
        className="sky-fade relative isolate mx-auto flex w-full max-w-120 flex-1 flex-col gap-2.5 overflow-x-clip px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]"
      >
        <Header title={tCommon("nav.plan")} sky />

        <DayTop
          heading={heading}
          sub={sub}
          onStep={(step) => setDate(shiftDay(date, step))}
          atEnd={false}
          calendar={{ date, today, onPick: setDate, future: true }}
          clock={(day) => {
            const planned = plannedOn(day);
            const total = planned.reduce((sum, value) => sum + value, 0);
            return (
              <ClockDay
                date={day}
                now={now}
                categories={categories.ids}
                minutes={planned}
                sub={total >= 24 * 60 ? t("clock.whole") : t("clock.planned")}
                label={t("clock.label", {
                  total: aloud(formatMinutes(total)),
                })}
                parts={categories.ids.map((category, i) => ({
                  name: categories.name(category),
                  icon: categories.icon(category),
                  minutes: planned[i],
                }))}
                onPick={openPlan}
                {...(day !== today && {
                  onIcon: () => setDate(today),
                  iconLabel: t("clock.today"),
                })}
              />
            );
          }}
        />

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
                      onOpen={() => openPlan(category)}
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
      {settings.isSuccess && plans.isSuccess && (
        <PlanSheet
          open={planSheet.open && rank >= 0}
          onClose={closePlan}
          category={shown}
          plan={shown ? current(shown) : undefined}
          plans={plans.data}
          today={today}
          rank={rank + 1}
          of={visible.length}
          weekStart={settings.data.weekStart}
          entryType={
            (shown ? settings.data.entryType[shown] : undefined) ?? "duration"
          }
          onEntryType={(type) =>
            shown &&
            save({ entryType: { ...settings.data.entryType, [shown]: type } })
          }
          onPlan={(changes) => shown && change(shown, changes)}
          onUp={() => shown && move(shown, visible[rank - 1])}
          onDown={() => shown && move(shown, visible[rank + 1])}
          onEdit={() => {
            closePlan();
            setCategorySheet({ open: true, category: shown });
          }}
          onHide={() => shown && hide(shown)}
        />
      )}
      <EntrySheet state={sheet} onStateChange={setSheet} date={today} />
      <CategorySheet
        state={categorySheet}
        onClose={() => setCategorySheet({ open: false })}
      />
    </>
  );
};
