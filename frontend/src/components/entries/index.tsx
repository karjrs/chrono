"use client";

import { BottomNav } from "@components/bottomNav";
import { CalendarSheet } from "@components/calendar/sheet";
import { Button } from "@components/common/ui/button";
import { Skeleton } from "@components/common/ui/skeleton";
import { EmptyDay } from "@components/emptyDay";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { rememberTab } from "@hooks/app/useTabBack";
import { BACK_KEY } from "@hooks/app/useTabBack/consts";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useEntryActions } from "@hooks/entries/useEntryActions";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { useNow } from "@hooks/time/useNow";
import { useTimeText } from "@hooks/time/useTimeText";
import { useRouter } from "@i18n/navigation";
import { useCategories } from "@services/categories";
import { useEntries } from "@services/entries";
import type { Category, DayEntry, Entry } from "@services/entries/types";
import { usePlans } from "@services/plans";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { useUpdateSettings } from "@services/settings/update";
import { HISTORY_DAYS, historyBase, historyOf } from "@utils/helpers/history";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { periodOffset } from "@utils/helpers/period";
import { CalendarDays } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { useEffect, useRef, useState } from "react";
import { toast } from "sonner";
import { EntriesCard } from "./card";
import { EntriesDay } from "./day";
import { EntriesFilter } from "./filter";
import { EntriesMenu } from "./menu";
import { EntriesNone } from "./none";
import { EntriesSearch } from "./search";

const PAGE = 7;
const PLACE_KEY = "chrono-history-place";
const DAY = /^\d{4}-\d{2}-\d{2}$/;

// Every entry, newest first. The filter lives in the URL, so the header's
// back arrow from the Overview returns to it.
export const Entries = () => {
  const formatMinutes = useTimeText();
  const t = useTranslations("entries");
  const tCommon = useTranslations("common");
  const tErrors = useTranslations("errors");
  const locale = useLocale();
  const router = useRouter();
  const params = useSearchParams();
  const now = useNow();
  const today = toLocalDate(now);
  const categories = useCategoryInfo();
  const added = useCategories();
  const settings = useSettings();
  const updateSettings = useUpdateSettings();
  const plans = usePlans();
  const [query, setQuery] = useState(params.get("q") ?? "");
  const [picked, setPicked] = useState<Category[]>(
    () => params.get("cat")?.split(",").filter(Boolean) ?? [],
  );
  const [from, setFrom] = useState(() => {
    const day = params.get("from") ?? "";
    return DAY.test(day) ? day : undefined;
  });
  const until = from && from < today ? from : today;
  const chosen = picked.filter((id) => categories.ids.includes(id));

  useEffect(() => {
    const next = new URLSearchParams();
    if (query) next.set("q", query);
    if (picked.length) next.set("cat", picked.join(","));
    if (from) next.set("from", from);
    const search = next.toString();
    window.history.replaceState(
      null,
      "",
      `${window.location.pathname}${search ? `?${search}` : ""}`,
    );
  }, [query, picked, from]);

  const entries = useEntries({
    from: shiftDay(until, -HISTORY_DAYS),
    to: shiftDay(until, 1),
  });
  const history = historyOf({
    entries: entries.data ?? [],
    until,
    query,
    picked: chosen,
    nameOf: categories.name,
  });

  // A new filter starts at the top with the first days again.
  const filter = [query, picked.join(), from].join("|");
  // Back by the header arrow, the same filter comes back at the same place.
  const [place] = useState<{ count: number; scroll: number } | undefined>(
    () => {
      try {
        if (!sessionStorage.getItem(BACK_KEY)) return;
        const stored = JSON.parse(sessionStorage.getItem(PLACE_KEY) ?? "null");
        return stored?.filter === filter ? stored : undefined;
      } catch {
        return;
      }
    },
  );
  const [count, setCount] = useState(place?.count ?? PAGE);
  const latest = useRef({ filter, count, scroll: 0 });
  latest.current = { ...latest.current, filter, count };
  useEffect(() => {
    sessionStorage.removeItem(BACK_KEY);
    // The next screen's jump to the top comes after the address changed.
    const keep = () => {
      if (window.location.pathname === "/entries")
        latest.current.scroll = window.scrollY;
    };
    window.addEventListener("scroll", keep, { passive: true });
    return () => {
      window.removeEventListener("scroll", keep);
      sessionStorage.setItem(PLACE_KEY, JSON.stringify(latest.current));
    };
  }, []);
  const ready = entries.isSuccess;
  useEffect(() => {
    if (place && ready) window.scrollTo({ top: place.scroll });
  }, [place, ready]);
  const [wasFilter, setWasFilter] = useState(filter);
  if (filter !== wasFilter) {
    setWasFilter(filter);
    setCount(PAGE);
  }
  const firstFilter = useRef(filter);
  useEffect(() => {
    if (filter !== firstFilter.current) window.scrollTo({ top: 0 });
  }, [filter]);

  const days = history.days.slice(0, count);
  const more = history.days.length > count;
  // The next days come in 500 px before the end, without a button.
  const end = useRef<HTMLDivElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: a new observer after each page reports the end again if it is still in reach
  useEffect(() => {
    const el = end.current;
    if (!el || !more) return;
    const eye = new IntersectionObserver(
      (seen) => {
        if (seen.some((item) => item.isIntersecting))
          setCount((value) => value + PAGE);
      },
      { rootMargin: "0px 0px 500px 0px" },
    );
    eye.observe(el);
    return () => eye.disconnect();
  }, [more, count]);

  const { repeat, keep } = useEntryActions();
  const removeEntry = useRemoveEntry();
  const saved = useSaved();
  const addSaved = useAddSaved();
  const [sheet, setSheet] = useState(CLOSED_SHEET);
  const [menuFor, setMenuFor] = useState<Entry>();
  const [calendar, setCalendar] = useState(false);
  // A part of an entry over midnight edits the whole entry.
  const whole = (entry: DayEntry): Entry =>
    entries.data?.find((other) => other.id === entry.id) ?? entry;

  const dayMonth = (date: string) =>
    fromLocalDate(date).toLocaleDateString(locale, {
      day: "numeric",
      month: "long",
    });
  const weekday = (date: string) => {
    const text = fromLocalDate(date).toLocaleDateString(locale, {
      weekday: "long",
    });
    return text.charAt(0).toUpperCase() + text.slice(1);
  };
  const heading = (date: string) => {
    const near =
      date === today
        ? tCommon("days.today")
        : date === shiftDay(today, -1)
          ? tCommon("days.yesterday")
          : undefined;
    // The year only for an older date from another year.
    const year =
      date.slice(0, 4) !== today.slice(0, 4) && date < shiftDay(today, -60)
        ? ` ${date.slice(0, 4)}`
        : "";
    const full = `${weekday(date)}, ${dayMonth(date)}${year}`;
    return near
      ? { title: near, sub: full }
      : { title: weekday(date), sub: `${dayMonth(date)}${year}` };
  };
  const openDay = (date: string) => {
    rememberTab({
      href: `/entries${window.location.search}`,
      key: "entries",
    });
    router.push({
      pathname: "/",
      query: {
        range: "day",
        offset: periodOffset("day", now, fromLocalDate(date)),
      },
    });
  };
  const dayOf = (date: string, hits: DayEntry[], all: DayEntry[]) => {
    const cap = Math.max(
      1440,
      all.reduce((sum, entry) => sum + entry.minutes, 0),
    );
    return (
      <EntriesDay
        key={date}
        {...heading(date)}
        minutes={hits.reduce((sum, entry) => sum + entry.minutes, 0)}
        parts={categories.ids
          .map((category) => ({
            category,
            share:
              hits
                .filter((entry) => entry.category === category)
                .reduce((sum, entry) => sum + entry.minutes, 0) / cap,
          }))
          .filter(({ share }) => share > 0)}
        entries={hits}
        onOpen={() => openDay(date)}
        onEdit={(entry) =>
          setSheet({
            open: true,
            category: entry.category,
            entry: whole(entry),
          })
        }
        onMore={(entry) => setMenuFor(whole(entry))}
      />
    );
  };

  const empty = !history.find && until === today && days[0]?.date !== today;
  const where =
    chosen.length === 1
      ? t("none.inOne", { name: categories.name(chosen[0]) })
      : chosen.length
        ? t("none.inMany")
        : "";
  const card = () => {
    const { ids, plan, base, kind } = historyBase({
      history,
      picked: chosen,
      query,
      plans: plans.data ?? [],
      until,
      added: new Map(
        (added.data ?? []).map((category) => [
          category.id,
          toLocalDate(new Date(category.createdAt)),
        ]),
      ),
    });
    const total = history.total;
    const big = (minutes: number) =>
      minutes >= 6000
        ? formatMinutes(Math.round(minutes / 60) * 60)
        : formatMinutes(minutes);
    const last = days[0]?.date ?? today;
    const when =
      until < today
        ? t("card.until", { day: dayMonth(until) })
        : t("card.last", {
            day:
              last === today
                ? t("card.today")
                : last === shiftDay(today, -1)
                  ? t("card.yesterday")
                  : dayMonth(last),
          });
    return (
      <EntriesCard
        parts={ids.map((category) => ({
          category,
          share: (history.by.get(category) ?? 0) / Math.max(base, total),
        }))}
        minutes={total}
        percent={base ? (total / base) * 100 : 100}
        valueText={t(`card.of.${kind}`, { base: big(base) })}
        percentText={
          kind === "plan"
            ? total === plan
              ? t("card.pct.done")
              : total > plan
                ? t("card.pct.extra", { time: big(total - plan) })
                : t("card.pct.left", { time: big(plan - total) })
            : t(`card.pct.${kind}`)
        }
        note={t("card.note", { count: history.count, when })}
        names={ids.map(categories.name).join(", ")}
        onPercent={!!settings.data?.historyPercent}
        onPage={(historyPercent) =>
          updateSettings.mutate(
            { historyPercent },
            { onError: () => toast.error(tErrors("unexpected")) },
          )
        }
      />
    );
  };

  return (
    <>
      <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-2.5 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]">
        <Header title={tCommon("nav.entries")} />

        <div className="flex items-center gap-2">
          <EntriesSearch value={query} onChange={setQuery} />
          <Button
            type="button"
            variant="card"
            size="icon"
            aria-label={t("calendar")}
            onClick={() => setCalendar(true)}
            className="size-12.5"
          >
            <CalendarDays aria-hidden />
          </Button>
        </div>
        <EntriesFilter
          categories={[
            ...(settings.data?.order ?? []).filter(
              (id) => !settings.data?.hidden.includes(id),
            ),
            ...(settings.data?.hidden ?? []),
          ]}
          picked={chosen}
          onChange={setPicked}
        />
        {from && (
          <div className="flex items-center justify-between gap-3">
            <p className="text-sm leading-5 font-semibold text-muted-foreground">
              {t("fromDay", { day: dayMonth(until) })}
            </p>
            <Button
              type="button"
              variant="secondary"
              onClick={() => setFrom(undefined)}
              className="min-h-11 text-sm"
            >
              {t("backToToday")}
            </Button>
          </div>
        )}

        {entries.isPending && (
          <div
            role="status"
            aria-label={t("loading")}
            className="flex flex-col gap-2.5"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex h-17 items-center gap-3.5 rounded-row bg-card pr-4.5 pl-3 shadow-lift"
              >
                <Skeleton className="size-11 rounded-2xl" />
                <div className="flex flex-1 flex-col gap-2.25">
                  <Skeleton className="h-3.25 w-30" />
                  <Skeleton className="h-2.75 w-17.5" />
                </div>
                <Skeleton className="h-3.25 w-14" />
              </div>
            ))}
          </div>
        )}
        {entries.isError && (
          <p role="alert" className="text-center text-destructive">
            {t("loadError")}
          </p>
        )}
        {entries.isSuccess && (
          <>
            {history.find && history.count > 0 && card()}
            {history.find && !days.length && (
              <EntriesNone
                heading={
                  query.trim()
                    ? t("none.query", { query: query.trim(), where })
                    : t("none.empty", { where })
                }
                text={t(query.trim() ? "none.queryHint" : "none.hint")}
                onClear={() => {
                  setQuery("");
                  setPicked([]);
                }}
              />
            )}
            {empty && (
              <>
                {dayOf(today, [], [])}
                <EmptyDay
                  onAdd={() => setSheet({ ...sheet, open: true })}
                  onFill={
                    saved.data?.length
                      ? () => {
                          addSaved(saved.data, today);
                          toast.success(tCommon("emptyDay.filled"));
                        }
                      : undefined
                  }
                />
              </>
            )}
            {days.map(({ date, hits, all }) => dayOf(date, hits, all))}
            {more ? (
              <div ref={end} className="h-px" />
            ) : (
              days.length > 0 && (
                <p className="py-4 text-center text-sm leading-5 font-semibold text-muted-foreground">
                  {t("end")}
                </p>
              )
            )}
          </>
        )}
      </main>

      {/* A new entry is always for today; one picked category comes with it. */}
      <BottomNav
        category={chosen.length === 1 ? chosen[0] : undefined}
        onAdd={() =>
          setSheet({
            open: true,
            category: chosen.length === 1 ? chosen[0] : sheet.category,
            only: chosen.length === 1,
          })
        }
      />
      <CalendarSheet
        open={calendar}
        onClose={() => setCalendar(false)}
        onPick={(pick) => setFrom(pick.from === today ? undefined : pick.from)}
        level="day"
        dayOnly
        selected={until}
        today={today}
        weekStart={settings.data?.weekStart ?? 1}
        category={chosen.length === 1 ? chosen[0] : undefined}
      />
      <EntrySheet state={sheet} onStateChange={setSheet} date={today} />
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
