"use client";

import { BottomNav } from "@components/bottomNav";
import { ClockBig } from "@components/clock/big";
import { Button } from "@components/common/ui/button";
import { EmptyDay } from "@components/emptyDay";
import { EntriesMenu } from "@components/entries/menu";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { Start } from "@components/start";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useEntryActions } from "@hooks/entries/useEntryActions";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { usePlace } from "@hooks/place/usePlace";
import { useNow } from "@hooks/time/useNow";
import { useRangeLabel } from "@hooks/time/useRangeLabel";
import { useRouter } from "@i18n/navigation";
import { useEntries } from "@services/entries";
import type { Category, Entry } from "@services/entries/types";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { statsRange } from "@utils/helpers/categoryStats";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate, toLocalDate } from "@utils/helpers/localDate";
import { minutesByCategory } from "@utils/helpers/minutesByCategory";
import { getPeriod, periodOffset, shiftPeriod } from "@utils/helpers/period";
import type { Scope } from "@utils/helpers/period/types";
import { getPeriodPlan } from "@utils/helpers/periodPlan";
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
import { SWIPE_MIN, WASH_MASK } from "./consts";
import { TodayHeading } from "./heading";
import { SCOPES } from "./heading/consts";
import { TodayPreview } from "./preview";
import { TodaySkeleton } from "./skeleton";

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
  const weekStart = settings.data?.weekStart ?? 1;
  const period = getPeriod(scope, shiftPeriod(scope, now, offset), weekStart);
  const entries = useEntries({ from: period.from, to: period.to });
  const wide = useEntries(
    statsRange(scope, period, today, weekStart),
    !!category,
  );
  const saved = useSaved();
  const addSaved = useAddSaved();
  const [sheet, setSheet] = useState(CLOSED_SHEET);
  const [menuFor, setMenuFor] = useState<Entry>();
  const { repeat, keep } = useEntryActions();
  const removeEntry = useRemoveEntry();
  const swipe = useRef<{ x: number; y: number; at: number }>(undefined);

  const day = scope === "day";
  const live = day && offset === 0;
  const long = scope === "month" || scope === "year";
  const list = entries.data ?? [];
  const minutes = minutesByCategory(list, ids);
  const sum = minutes.reduce((total, value) => total + value, 0);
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
  const shown = (settings.data?.order ?? []).filter(
    (value) =>
      value === category ||
      !settings.data?.hidden.includes(value) ||
      minutes[ids.indexOf(value)] > 0,
  );
  const goalOf = (value: Category) =>
    settings.data
      ? getPeriodPlan({
          scope,
          plan: settings.data.planMinutes[value],
          daysPerWeek: settings.data.daysPerWeek[value],
          days: period.days,
        })
      : 0;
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
  const openSheet = (category = sheet.category) =>
    setSheet({ open: true, category });

  if (settings.isSuccess && !settings.data.startDone) {
    return <Start settings={settings.data} />;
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
            opacity: category
              ? category === "sleep"
                ? "var(--wash-sleep)"
                : "var(--wash)"
              : 0,
            maskImage: WASH_MASK,
          }}
          className="pointer-events-none absolute inset-x-0 top-0 -z-10 h-117.5 transition-[opacity,background-color] duration-420 motion-reduce:transition-none"
        />
        <Header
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
          steps={
            category
              ? {
                  onPrevious: () => go({ offset: offset - 1 }),
                  onNext: () => go({ offset: offset + 1 }),
                  atEnd: offset >= 0,
                }
              : undefined
          }
        />

        <div
          className="flex touch-pan-y flex-col gap-3"
          onPointerDown={(event) => {
            swipe.current = { x: event.clientX, y: event.clientY, at: 0 };
          }}
          onPointerUp={(event) => {
            const start = swipe.current;
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return;
            start.at = Date.now();
            if (category) go({ cat: neighbour(dx > 0 ? -1 : 1) });
            else if (dx > 0) go({ offset: offset - 1 });
            else if (offset < 0) go({ offset: offset + 1 });
          }}
          // The tap that ends a swipe must not open a category card.
          onClickCapture={(event) => {
            if (Date.now() - (swipe.current?.at ?? 0) < 300)
              event.stopPropagation();
          }}
        >
          {entries.isPending || settings.isPending || categories.isPending ? (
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
                    sub={t("clock.of", {
                      cap: formatMinutes(goalOf(category)),
                    })}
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
                    minutes={minutes}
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
              <Button
                type="button"
                variant="card"
                size="icon"
                aria-label={
                  category
                    ? t("preview.previousCategory", {
                        name: categories.name(neighbour(-1)),
                      })
                    : t(`range.previous.${scope}`)
                }
                onClick={() =>
                  category
                    ? go({ cat: neighbour(-1) })
                    : go({ offset: offset - 1 })
                }
                className="absolute top-24.5 -left-2.5"
              >
                <ChevronLeft aria-hidden strokeWidth={2.4} />
              </Button>
              <Button
                type="button"
                variant="card"
                size="icon"
                aria-label={
                  category
                    ? t("preview.nextCategory", {
                        name: categories.name(neighbour(1)),
                      })
                    : t(`range.next.${scope}`)
                }
                disabled={!category && offset >= 0}
                onClick={() =>
                  category
                    ? go({ cat: neighbour(1) })
                    : go({ offset: offset + 1 })
                }
                className="absolute top-24.5 -right-2.5"
              >
                <ChevronRight aria-hidden strokeWidth={2.4} />
              </Button>
            </div>
          )}

          {(entries.isError || settings.isError) && (
            <p role="alert" className="text-center text-destructive">
              {t("loadError")}
            </p>
          )}
          {category &&
            entries.isSuccess &&
            settings.isSuccess &&
            wide.isSuccess && (
              <TodayPreview
                category={category}
                scope={scope}
                period={period}
                today={today}
                settings={settings.data}
                entries={list}
                wide={wide.data}
                minutes={spentOf(category)}
                goal={goalOf(category)}
                rank={
                  settings.data.order
                    .filter((value) => !settings.data.hidden.includes(value))
                    .indexOf(category) + 1
                }
                onEdit={(entry) =>
                  setSheet({ open: true, category: entry.category, entry })
                }
                onMore={setMenuFor}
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
              <div className="grid grid-cols-2 gap-2.5">
                {shown.map((value, i) => (
                  <TodayCategoryCard
                    key={value}
                    category={value}
                    minutes={spentOf(value)}
                    goal={goalOf(value)}
                    rank={i + 1}
                    onPress={() => openCategory(value)}
                  />
                ))}
              </div>
            ))}
        </div>
      </main>

      <BottomNav onAdd={() => openSheet(category)} />

      <EntrySheet
        state={sheet}
        onStateChange={setSheet}
        date={day ? period.from : today}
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
