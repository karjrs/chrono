"use client";

import { BottomNav } from "@components/bottomNav";
import { CalendarSheet } from "@components/calendar/sheet";
import type { CalendarPick } from "@components/calendar/types";
import { CategorySheet } from "@components/categorySheet";
import { RangeDots } from "@components/clock/rangeDots";
import { ClockTape } from "@components/clock/tape";
import { Button } from "@components/common/ui/button";
import { EmptyDay } from "@components/emptyDay";
import { EntriesMenu } from "@components/entries/menu";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { SkyScene } from "@components/sky";
import { Start } from "@components/start";
import { useStoredView } from "@hooks/app/useStoredView";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useEntryActions } from "@hooks/entries/useEntryActions";
import { usePeriodTotals } from "@hooks/entries/usePeriodTotals";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { useBarLabel } from "@hooks/time/useBarLabel";
import { useNow } from "@hooks/time/useNow";
import { useRangeLabel } from "@hooks/time/useRangeLabel";
import { useTimeText } from "@hooks/time/useTimeText";
import { useRouter } from "@i18n/navigation";
import { useEntries } from "@services/entries";
import type { Category, Entry } from "@services/entries/types";
import { usePlans } from "@services/plans";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { categoryStats, statsRange } from "@utils/helpers/categoryStats";
import { aloud } from "@utils/helpers/formatMinutes";
import { fromLocalDate, toLocalDate } from "@utils/helpers/localDate";
import { periodOffset } from "@utils/helpers/period";
import type { Scope } from "@utils/helpers/period/types";
import { planNote } from "@utils/helpers/planNote";
import { skyAt, skyVars } from "@utils/helpers/sky";
import { ALL_SHOWN } from "@utils/helpers/sky/consts";
import {
  CalendarDays,
  CalendarMinus2,
  CalendarRange,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { type CSSProperties, useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { TodayCategoryCard } from "./categoryCard";
import { TodayChartCard } from "./chartCard";
import { TodayClock } from "./clock";
import { SWIPE_MIN } from "./consts";
import { TodayHeading } from "./heading";
import { SCOPES } from "./heading/consts";
import { TodayPreview } from "./preview";
import { PREVIEW_VIEWS, YEAR_VIEWS } from "./preview/consts";
import type { PreviewView } from "./preview/types";
import { TodayProgressRow } from "./progressRow";
import { TodaySkeleton } from "./skeleton";
import { TodayStats } from "./stats";
import { TodayViewHeading } from "./viewHeading";

export const Today = () => {
  const formatMinutes = useTimeText();
  const t = useTranslations("today");
  const tCommon = useTranslations("common");
  const rangeLabel = useRangeLabel();
  const router = useRouter();
  const params = useSearchParams();
  const scope: Scope =
    SCOPES.find((value) => value === params.get("range")) ?? "day";
  const offset = Math.min(0, Math.trunc(Number(params.get("offset"))) || 0);
  const categories = useCategoryInfo();
  const ids = categories.ids;
  const category = ids.find((value) => value === params.get("cat"));
  // Ticks every minute, so after midnight the screen moves to the new day.
  const now = useNow();
  const today = toLocalDate(now);
  const settings = useSettings();
  const plans = usePlans();
  const weekStart = settings.data?.weekStart ?? 1;
  // A week picked in the calendar starts on the day tapped.
  const firstParam = Number(params.get("first") ?? Number.NaN);
  const first =
    scope === "week" &&
    Number.isInteger(firstParam) &&
    firstParam >= 0 &&
    firstParam <= 6 &&
    firstParam !== weekStart
      ? firstParam
      : undefined;
  const {
    period,
    entries,
    day,
    live,
    list,
    minutes,
    spentOf,
    night,
    plannedOf,
    goalOf,
    clockMinutes,
    sum,
    cap,
    sun,
    minuteOfDay,
  } = usePeriodTotals({
    scope,
    offset,
    first,
    weekStart,
    now,
    ids,
    plans: plans.data ?? [],
  });
  const [view, stepView] = useStoredView("chrono-grid", 3);
  const [chosenView, setPreviewView] = useState<PreviewView>("list");
  const previewViews: readonly PreviewView[] =
    scope === "year" ? YEAR_VIEWS : PREVIEW_VIEWS;
  // A map left for a shorter range becomes the chart, also back in the year.
  if (!previewViews.includes(chosenView)) setPreviewView("chart");
  const previewView = previewViews.includes(chosenView) ? chosenView : "chart";
  const stepPreviewView = (by: 1 | -1 = 1) => {
    const n = previewViews.length;
    setPreviewView(
      previewViews[(previewViews.indexOf(previewView) + by + n) % n],
    );
  };
  const [editing, setEditing] = useState<Category>();
  const wide = useEntries(
    statsRange(scope, period, today, weekStart),
    !!category || view === 2,
  );
  const barLabel = useBarLabel(scope);
  const saved = useSaved();
  const addSaved = useAddSaved();
  const [sheet, setSheet] = useState(CLOSED_SHEET);
  const [menuFor, setMenuFor] = useState<Entry>();
  const { repeat, keep } = useEntryActions();
  const removeEntry = useRemoveEntry();
  // Where a swipe starts says what it changes: the time (date and clock),
  // the category (its name) or the view (the data under it).
  const swipe = useRef<{
    x: number;
    y: number;
    at: number;
    zone: string;
  }>(undefined);

  const { heading, sub } = rangeLabel(
    scope,
    offset,
    period,
    first !== undefined,
  );
  const _scopeIcon = day
    ? live && night
      ? Moon
      : Sun
    : { week: CalendarMinus2, month: CalendarDays, year: CalendarRange }[
        scope as Exclude<Scope, "day">
      ];
  const nextScope = SCOPES[(SCOPES.indexOf(scope) + 1) % SCOPES.length];
  const iconTap = {
    onIcon: () => pickScope(nextScope),
    iconLabel: t("clock.show", { scope: nextScope }),
  };

  const go = (next: {
    scope?: Scope;
    offset?: number;
    cat?: Category | null;
    first?: number | null;
  }) => {
    const cat = next.cat === undefined ? category : next.cat;
    const week =
      next.first === undefined
        ? (next.scope ?? scope) === scope
          ? first
          : undefined
        : (next.first ?? undefined);
    router.replace(
      {
        pathname: "/",
        query: {
          range: next.scope ?? scope,
          offset: next.offset ?? offset,
          ...(week !== undefined && { first: week }),
          ...(cat && { cat }),
        },
      },
      { scroll: false },
    );
  };
  const visible = (settings.data?.order ?? []).filter(
    (value) => !settings.data?.hidden.includes(value),
  );
  const shown = (settings.data?.order ?? []).filter(
    (value) =>
      value === category ||
      (visible.includes(value) && plannedOf(value) > 0) ||
      minutes[ids.indexOf(value)] > 0,
  );
  const subOf = (value: Category) => {
    const note = planNote(spentOf(value), plannedOf(value));
    return note === "of"
      ? t("clock.of", { cap: formatMinutes(goalOf(value)) })
      : t(`clock.${note}`);
  };
  const viewTitle = [
    t("views.cards"),
    t("views.progress"),
    t(`preview.chart.${scope}`),
  ][view];
  const unplanned = day
    ? visible.filter((value) => !shown.includes(value))
    : [];
  const neighbour = (step: 1 | -1) => {
    const at = shown.indexOf(category ?? shown[0]);
    return shown[(at + step + shown.length) % shown.length];
  };
  const scrolled = useRef<number>(undefined);
  const openCategory = (value: Category | null) => {
    if (value && !category) scrolled.current = window.scrollY;
    go({ cat: value });
    if (value) window.scrollTo({ top: 0 });
  };
  useEffect(() => {
    if (category || scrolled.current === undefined) return;
    window.scrollTo({ top: scrolled.current });
    scrolled.current = undefined;
  }, [category]);

  useEffect(() => {
    if (!category) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !event.defaultPrevented) {
        router.replace(
          { pathname: "/", query: { range: scope, offset } },
          { scroll: false },
        );
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [category, router, scope, offset]);
  // While the day the user started from lies in the period, going back to
  // a day leads to it.
  const anchor = useRef<string>(undefined);
  const pickScope = (next: Scope) => {
    if (day) anchor.current = period.from;
    const back =
      next === "day" &&
      anchor.current &&
      anchor.current >= period.from &&
      anchor.current <= period.to
        ? anchor.current
        : undefined;
    const first = back
      ? fromLocalDate(back)
      : offset === 0
        ? now
        : fromLocalDate(period.from);
    go({ scope: next, offset: periodOffset(next, now, first, weekStart) });
  };
  const [calendar, setCalendar] = useState(false);
  const pickDate = ({ scope: next, from }: CalendarPick) => {
    const date = fromLocalDate(from);
    const custom =
      next === "week" && date.getDay() !== weekStart ? date.getDay() : null;
    anchor.current = next === "week" ? from : undefined;
    go({
      scope: next,
      offset: periodOffset(next, now, date, custom ?? weekStart),
      first: custom,
    });
  };
  // In a category's preview the plus goes straight to the form.
  const openSheet = (value?: Category) =>
    setSheet({
      open: true,
      category: value ?? sheet.category,
      only: !!value,
    });

  if (settings.isSuccess && !settings.data.startDone) {
    return plans.isSuccess ? (
      <Start settings={settings.data} plans={plans.data} today={today} />
    ) : null;
  }

  return (
    <>
      <main
        style={
          {
            ...skyVars(
              live ? skyAt(minuteOfDay, sun[0], sun[1]) : null,
              settings.data?.background ?? ALL_SHOWN,
              category,
            ),
            "--muted-foreground": "var(--muted-sky)",
          } as CSSProperties
        }
        className="sky-fade relative isolate mx-auto flex w-full max-w-120 flex-1 flex-col gap-3 overflow-x-clip px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]"
      >
        <Header
          sky
          back={
            category
              ? {
                  label: t(`preview.back.${day ? "day" : "other"}`),
                  onClick: () => openCategory(null),
                  ring: { ids, minutes: clockMinutes, cap: Math.max(cap, sum) },
                }
              : undefined
          }
        />
        <TodayHeading
          heading={heading}
          sub={sub}
          scope={scope}
          onOpen={() => setCalendar(true)}
          steps={{
            onPrevious: () => go({ offset: offset - 1 }),
            onNext: () => go({ offset: offset + 1 }),
            atEnd: offset >= 0,
          }}
        />

        <div
          className="flex touch-pan-y flex-col gap-3"
          onPointerDown={(event) => {
            swipe.current = {
              x: event.clientX,
              y: event.clientY,
              at: 0,
              zone:
                (event.target as Element)
                  .closest("[data-zone]")
                  ?.getAttribute("data-zone") ?? "time",
            };
          }}
          onPointerUp={(event) => {
            const start = swipe.current;
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return;
            if (start.zone === "tape") return;
            start.at = Date.now();
            const step = dx > 0 ? -1 : 1;
            if (start.zone === "view")
              (category ? stepPreviewView : stepView)(step);
            else if (start.zone === "category" && category)
              go({ cat: neighbour(step) });
            else if (dx > 0) go({ offset: offset - 1 });
            else if (offset < 0) go({ offset: offset + 1 });
          }}
          // The tap that ends a swipe must not open a category card.
          onClickCapture={(event) => {
            if (Date.now() - (swipe.current?.at ?? 0) < 300)
              event.stopPropagation();
          }}
        >
          {entries.isPending ||
          settings.isPending ||
          plans.isPending ||
          categories.isPending ? (
            <TodaySkeleton />
          ) : (
            <div
              style={
                {
                  "--track": "var(--sky-track)",
                  "--day": "var(--day-sky)",
                  "--night": "var(--night-sky)",
                } as CSSProperties
              }
              className="relative"
            >
              <SkyScene
                part="sky"
                bar
                className="fixed inset-x-0 top-0 -z-20"
              />
              <SkyScene
                part="land"
                className="absolute inset-x-0 top-0 -z-10"
              />
              {/* Same names as the small clock on its card and the back arrow:
                  opening a category morphs one into the other. */}
              <ClockTape
                keyOf={(step) => String(offset + step)}
                render={(step) => (
                  <TodayClock
                    scope={scope}
                    offset={offset + step}
                    first={first}
                    weekStart={weekStart}
                    now={now}
                    ids={ids}
                    plans={plans.data ?? []}
                    category={category}
                    iconTap={iconTap}
                    openCategory={openCategory}
                    centre={step === 0}
                  />
                )}
                onStep={(step) => go({ offset: offset + step })}
                atEnd={offset >= 0}
                range={{
                  onStep: (step) =>
                    pickScope(SCOPES[SCOPES.indexOf(scope) + step]),
                  longer: scope !== "year",
                  shorter: scope !== "day",
                }}
              />
              <RangeDots active={SCOPES.indexOf(scope)} category={category} />
              {/* Swipe changes the category; these are for the keyboard and
                  screen readers only. */}
              {category && (
                <>
                  <Button
                    type="button"
                    variant="card"
                    size="icon"
                    aria-label={t("preview.previousCategory", {
                      name: categories.name(neighbour(-1)),
                    })}
                    onClick={() => go({ cat: neighbour(-1) })}
                    className="not-focus-visible:sr-only absolute top-24.5 -left-2.5"
                  >
                    <ChevronLeft aria-hidden strokeWidth={2.4} />
                  </Button>
                  <Button
                    type="button"
                    variant="card"
                    size="icon"
                    aria-label={t("preview.nextCategory", {
                      name: categories.name(neighbour(1)),
                    })}
                    onClick={() => go({ cat: neighbour(1) })}
                    className="not-focus-visible:sr-only absolute top-24.5 -right-2.5"
                  >
                    <ChevronRight aria-hidden strokeWidth={2.4} />
                  </Button>
                </>
              )}
            </div>
          )}

          {(entries.isError || settings.isError || plans.isError) && (
            <p role="alert" className="text-center text-destructive">
              {t("loadError")}
            </p>
          )}
          {category &&
            entries.isSuccess &&
            settings.isSuccess &&
            plans.isSuccess &&
            wide.isSuccess && (
              <TodayPreview
                category={category}
                scope={scope}
                period={period}
                today={today}
                settings={settings.data}
                plans={plans.data}
                entries={list}
                wide={wide.data}
                minutes={spentOf(category)}
                goal={plannedOf(category)}
                rank={
                  settings.data.order
                    .filter((value) => !settings.data.hidden.includes(value))
                    .indexOf(category) + 1
                }
                onEdit={(entry) =>
                  setSheet({ open: true, category: entry.category, entry })
                }
                onMore={setMenuFor}
                view={previewView}
                onNextView={() => stepPreviewView()}
                dots={{
                  count: shown.length,
                  active: shown.indexOf(category),
                }}
                onEditCategory={() => setEditing(category)}
              />
            )}
          {!category &&
            entries.isSuccess &&
            settings.isSuccess &&
            (day && list.length === 0 ? (
              <EmptyDay
                onAdd={() => openSheet()}
                onFill={
                  saved.data?.length
                    ? () => {
                        addSaved(saved.data, period.from);
                        toast.success(tCommon("emptyDay.filled"));
                      }
                    : undefined
                }
              />
            ) : (
              <>
                <TodayStats
                  scope={scope}
                  offset={offset}
                  first={first}
                  numbers={settings.data.numbers}
                />
                <div data-zone="view" className="flex flex-col gap-3">
                  <TodayViewHeading
                    heading={viewTitle}
                    active={view}
                    count={3}
                    onNext={() => stepView()}
                  />
                  {view === 0 && (
                    <div className="grid grid-cols-2 gap-2.5">
                      {shown.map((value, i) => (
                        <TodayCategoryCard
                          key={value}
                          category={value}
                          minutes={spentOf(value)}
                          goal={goalOf(value)}
                          planned={plannedOf(value)}
                          rank={i + 1}
                          onPress={() => openCategory(value)}
                        />
                      ))}
                    </div>
                  )}
                  {view === 1 && (
                    <div className="flex flex-col gap-2.5">
                      {shown.map((value) => (
                        <TodayProgressRow
                          key={value}
                          category={value}
                          minutes={spentOf(value)}
                          goal={goalOf(value)}
                          sub={subOf(value)}
                          label={aloud(
                            t("views.rowLabel", {
                              name: categories.name(value),
                              minutes: formatMinutes(spentOf(value)),
                              sub: subOf(value),
                            }),
                          )}
                          onPress={() => openCategory(value)}
                        />
                      ))}
                    </div>
                  )}
                  {view === 2 &&
                    (wide.isSuccess ? (
                      <div className="flex flex-col gap-2.5">
                        {shown.map((value) => {
                          const stats = categoryStats({
                            entries: wide.data,
                            category: value,
                            scope,
                            period,
                            today,
                            weekStart,
                            plans: plans.data ?? [],
                          });
                          const bars = stats.bars.map((bar) => ({
                            label: barLabel(bar),
                            minutes: bar.minutes,
                          }));
                          return (
                            <TodayChartCard
                              key={value}
                              category={value}
                              bars={bars}
                              selected={stats.selected}
                              label={t("views.chartLabel", {
                                name: categories.name(value),
                                title: viewTitle,
                                minutes: aloud(
                                  formatMinutes(
                                    bars.reduce(
                                      (all, bar) => all + bar.minutes,
                                      0,
                                    ),
                                  ),
                                ),
                              })}
                              onPress={() => openCategory(value)}
                            />
                          );
                        })}
                      </div>
                    ) : (
                      <p className="text-center text-muted-foreground">
                        {t("loading")}
                      </p>
                    ))}
                </div>
                {unplanned.length > 0 && (
                  <p className="px-3 text-center text-sm leading-5 font-medium text-muted-foreground">
                    {t("unplanned", {
                      names: unplanned.map(categories.name).join(", "),
                    })}
                  </p>
                )}
              </>
            ))}
        </div>
      </main>

      <BottomNav onAdd={() => openSheet(category)} category={category} />
      <CalendarSheet
        open={calendar}
        onClose={() => setCalendar(false)}
        onPick={pickDate}
        level={scope}
        selected={period.from}
        today={today}
        weekStart={weekStart}
        category={category}
      />
      <CategorySheet
        state={editing ? { open: true, category: editing } : { open: false }}
        onClose={() => setEditing(undefined)}
      />

      <EntrySheet
        state={sheet}
        onStateChange={setSheet}
        date={day ? period.from : offset < 0 ? period.to : today}
      />
      <EntriesMenu
        entry={menuFor}
        onClose={() => setMenuFor(undefined)}
        onEdit={(entry) => {
          setMenuFor(undefined);
          setSheet({ open: true, category: entry.category, entry });
        }}
        onRepeat={(entry) => {
          setMenuFor(undefined);
          repeat(entry, today);
        }}
        onKeep={(entry) => {
          setMenuFor(undefined);
          keep(entry);
        }}
        onRemove={(entry) => {
          setMenuFor(undefined);
          removeEntry(entry);
        }}
      />
    </>
  );
};
