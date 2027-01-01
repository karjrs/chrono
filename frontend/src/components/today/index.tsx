"use client";

import { BottomNav } from "@components/bottomNav";
import { CategorySheet } from "@components/categorySheet";
import { ClockBig } from "@components/clock/big";
import { Button } from "@components/common/ui/button";
import { EmptyDay } from "@components/emptyDay";
import { EntriesMenu } from "@components/entries/menu";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { Start } from "@components/start";
import { useStoredView } from "@hooks/app/useStoredView";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useEntryActions } from "@hooks/entries/useEntryActions";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { usePlace } from "@hooks/place/usePlace";
import { useBarLabel } from "@hooks/time/useBarLabel";
import { useNow } from "@hooks/time/useNow";
import { useRangeLabel } from "@hooks/time/useRangeLabel";
import { useRouter } from "@i18n/navigation";
import { useEntries } from "@services/entries";
import type { Category, Entry } from "@services/entries/types";
import { usePlans } from "@services/plans";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { categoryStats, statsRange } from "@utils/helpers/categoryStats";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { minutesByCategory } from "@utils/helpers/minutesByCategory";
import { getPeriod, periodOffset, shiftPeriod } from "@utils/helpers/period";
import type { Scope } from "@utils/helpers/period/types";
import { periodPlan, planOn } from "@utils/helpers/periodPlan";
import { planNote } from "@utils/helpers/planNote";
import { splitDay } from "@utils/helpers/span";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { wholeHours } from "@utils/helpers/wholeHours";
import {
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Moon,
  Sun,
} from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import {
  type CSSProperties,
  useEffect,
  useRef,
  useState,
  ViewTransition,
} from "react";
import { toast } from "sonner";
import { TodayCategoryCard } from "./categoryCard";
import { TodayChartCard } from "./chartCard";
import { SWIPE_MIN, WASH_MASK } from "./consts";
import { TodayHeading } from "./heading";
import { SCOPES } from "./heading/consts";
import { TodayPreview } from "./preview";
import { TodayProgressRow } from "./progressRow";
import { TodaySkeleton } from "./skeleton";
import { TodayViewHeading } from "./viewHeading";

export const Today = () => {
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
  const period = getPeriod(scope, shiftPeriod(scope, now, offset), weekStart);
  const entries = useEntries({ from: period.from, to: period.to });
  const [view, stepView] = useStoredView("chrono-grid", 3);
  const [previewView, stepPreviewView] = useStoredView("chrono-preview", 3);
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

  const day = scope === "day";
  const live = day && offset === 0;
  const long = scope === "month" || scope === "year";
  const list = entries.data ?? [];
  const minutes = minutesByCategory(list, ids);
  // Only the day's big clock splits an entry over midnight; the cards and the
  // plan count it whole on its end day.
  const next = useEntries(
    { from: shiftDay(period.from, 1), to: shiftDay(period.from, 1) },
    day,
  );
  const clockMinutes = day
    ? minutesByCategory(splitDay(list, next.data ?? []), ids)
    : minutes;
  const sum = clockMinutes.reduce((total, value) => total + value, 0);
  const total = long ? wholeHours(sum) : sum;
  const spentOf = (value: Category) => {
    const spent = minutes[ids.indexOf(value)];
    return long ? wholeHours(spent) : spent;
  };
  const cap = period.days * 1440;
  const { coords } = usePlace();
  const sun = getSunTimes(fromLocalDate(period.from), coords);
  const minuteOfDay = now.getHours() * 60 + now.getMinutes();
  const night = minuteOfDay < sun[0] || minuteOfDay >= sun[1];
  const { heading, sub } = rangeLabel(scope, offset, period);

  const go = (next: {
    scope?: Scope;
    offset?: number;
    cat?: Category | null;
  }) => {
    const cat = next.cat === undefined ? category : next.cat;
    router.replace(
      {
        pathname: "/",
        query: {
          range: next.scope ?? scope,
          offset: next.offset ?? offset,
          ...(cat && { cat }),
        },
      },
      { scroll: false },
    );
  };
  const plannedOf = (value: Category) => {
    const planned = periodPlan(
      plans.data ?? [],
      value,
      period.from,
      period.days,
    );
    return long ? wholeHours(planned) : planned;
  };
  // Without a plan in the period the clock keeps the usual day's scale.
  const goalOf = (value: Category) =>
    plannedOf(value) || (planOn(plans.data ?? [], value, today)?.minutes ?? 0);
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
  // The wash keeps its last colour while it fades out on the way back.
  const tone = useRef<Category>(undefined);
  if (category) tone.current = category;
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
  const pickScope = (next: Scope) => {
    const first = offset === 0 ? now : fromLocalDate(period.from);
    go({ scope: next, offset: periodOffset(next, now, first, weekStart) });
  };
  // In a category's preview the plus goes straight to the form.
  const openSheet = (value?: Category) =>
    setSheet({
      open: true,
      category: value ?? sheet.category,
      direct: !!value,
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
          category
            ? ({ "--muted-foreground": "var(--muted-on)" } as CSSProperties)
            : undefined
        }
        className="relative isolate mx-auto flex w-full max-w-120 flex-1 flex-col gap-3 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]"
      >
        <div
          aria-hidden
          style={{
            backgroundColor: tone.current
              ? `var(--cat-${tone.current})`
              : "transparent",
            opacity: category ? `var(--wash-${category})` : 0,
            maskImage: WASH_MASK,
          }}
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-117.5 transition-[opacity,background-color] duration-420 motion-reduce:transition-none"
        />
        <Header
          tone={category}
          back={
            category
              ? {
                  label: t(`preview.back.${day ? "day" : "other"}`),
                  onClick: () => openCategory(null),
                }
              : undefined
          }
        />
        <TodayHeading
          heading={heading}
          sub={sub}
          scope={scope}
          onScope={pickScope}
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
            <div className="relative">
              {/* Same names as the small clock on its card and the back arrow:
                  opening a category morphs one into the other. */}
              {category ? (
                <ViewTransition
                  key={category}
                  name={`clock-${category}`}
                  share="morph"
                  default="none"
                >
                  <ClockBig
                    categories={ids}
                    minutes={ids.map((value) =>
                      value === category
                        ? Math.min(spentOf(value), goalOf(value))
                        : 0,
                    )}
                    cap={goalOf(category)}
                    total={spentOf(category)}
                    sub={
                      planNote(spentOf(category), plannedOf(category)) === "of"
                        ? t("clock.of", {
                            cap: formatMinutes(goalOf(category)),
                          })
                        : t(
                            `clock.${planNote(spentOf(category), plannedOf(category))}`,
                          )
                    }
                    label={t("preview.clock", {
                      name: categories.name(category),
                      total: formatMinutes(spentOf(category)),
                      cap: formatMinutes(goalOf(category)),
                    })}
                    icon={categories.icon(category)}
                    full={
                      goalOf(category) > 0 &&
                      spentOf(category) >= goalOf(category)
                    }
                    tone={category}
                  />
                </ViewTransition>
              ) : (
                <ViewTransition name="clock-all" share="morph" default="none">
                  <ClockBig
                    categories={ids}
                    minutes={clockMinutes}
                    cap={Math.max(cap, sum)}
                    total={total}
                    sub={
                      sum >= cap
                        ? t(`clock.whole.${scope}`)
                        : t("clock.of", { cap: formatMinutes(cap) })
                    }
                    full={sum >= cap}
                    label={t(
                      live
                        ? night
                          ? "clock.labelNight"
                          : "clock.labelDay"
                        : "clock.label",
                      { total: formatMinutes(total), cap: formatMinutes(cap) },
                    )}
                    icon={day ? (live && night ? Moon : Sun) : CalendarDays}
                    sun={day ? sun : undefined}
                    now={live ? minuteOfDay : undefined}
                  />
                </ViewTransition>
              )}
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
                          label={t("views.rowLabel", {
                            name: categories.name(value),
                            minutes: formatMinutes(spentOf(value)),
                            sub: subOf(value),
                          })}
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
                                minutes: formatMinutes(
                                  bars.reduce(
                                    (all, bar) => all + bar.minutes,
                                    0,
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

      <BottomNav onAdd={() => openSheet(category)} />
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
