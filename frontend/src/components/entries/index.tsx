"use client";

import { BottomNav } from "@components/bottomNav";
import { Button } from "@components/common/ui/button";
import { Skeleton } from "@components/common/ui/skeleton";
import { EmptyDay } from "@components/emptyDay";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useEntryActions } from "@hooks/entries/useEntryActions";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { useDayLabel } from "@hooks/time/useDayLabel";
import { useNow } from "@hooks/time/useNow";
import { useEntries } from "@services/entries";
import type { Entry } from "@services/entries/types";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { getPeriod, periodOffset } from "@utils/helpers/period";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { EntriesDays } from "./days";
import { EntriesMenu } from "./menu";
import { EntriesRow } from "./row";

export const Entries = () => {
  const t = useTranslations("entries");
  const tNav = useTranslations("common.nav");
  const today = toLocalDate(useNow());
  const dayLabel = useDayLabel(today);
  const askedDay = useSearchParams().get("day");
  const [offset, setOffset] = useState(() =>
    askedDay
      ? Math.min(0, periodOffset("day", new Date(), fromLocalDate(askedDay))) ||
        0
      : 0,
  );
  const date = shiftDay(today, offset);
  const weekStart = useSettings().data?.weekStart ?? 1;
  const week = getPeriod("week", fromLocalDate(date), weekStart);
  const entries = useEntries({ from: week.from, to: week.to });
  const all = entries.data ?? [];
  const minutesOf = (day: string) =>
    all.reduce((sum, e) => (e.date === day ? sum + e.minutes : sum), 0);
  const list = all.filter((e) => e.date === date);
  const total = minutesOf(date);
  const { repeat, keep } = useEntryActions();
  const removeEntry = useRemoveEntry();
  const saved = useSaved();
  const addSaved = useAddSaved();
  const tCommon = useTranslations("common");
  const [sheet, setSheet] = useState(CLOSED_SHEET);
  const [menuFor, setMenuFor] = useState<Entry>();

  return (
    <>
      <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-2.5 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]">
        <Header title={tNav("entries")} />

        <div className="grid grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
          <Button
            type="button"
            variant="card"
            size="icon"
            aria-label={t("previous")}
            onClick={() => setOffset(offset - 7)}
          >
            <ChevronLeft aria-hidden strokeWidth={2.4} />
          </Button>
          <div aria-live="polite" className="text-center">
            <p className="text-body leading-5.5 font-bold">{dayLabel(date)}</p>
            <p className="text-sm leading-5 font-semibold text-muted-foreground">
              {t(total > 1440 ? "sum.over" : "sum.of", {
                total: formatMinutes(total),
              })}
            </p>
          </div>
          <Button
            type="button"
            variant="card"
            size="icon"
            aria-label={t("next")}
            disabled={week.to >= today}
            onClick={() => setOffset(Math.min(0, offset + 7))}
          >
            <ChevronRight aria-hidden strokeWidth={2.4} />
          </Button>
        </div>
        <EntriesDays
          days={Array.from({ length: 7 }, (_, i) => {
            const day = shiftDay(week.from, i);
            return { date: day, minutes: minutesOf(day) };
          })}
          selected={date}
          today={today}
          onPick={(day) =>
            setOffset(
              periodOffset("day", fromLocalDate(today), fromLocalDate(day)),
            )
          }
        />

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
        {entries.isSuccess &&
          (list.length === 0 ? (
            <EmptyDay
              onAdd={() => setSheet({ ...sheet, open: true })}
              onFill={
                saved.data?.length
                  ? () => {
                      addSaved(saved.data, date);
                      toast.success(tCommon("emptyDay.filled"));
                    }
                  : undefined
              }
            />
          ) : (
            <ul className="flex flex-col gap-2.5">
              {list.map((entry) => (
                <EntriesRow
                  key={entry.id}
                  entry={entry}
                  onEdit={() =>
                    setSheet({ open: true, category: entry.category, entry })
                  }
                  onMore={() => setMenuFor(entry)}
                />
              ))}
            </ul>
          ))}
      </main>

      <BottomNav
        onAdd={() => setSheet({ open: true, category: sheet.category })}
      />
      <EntrySheet state={sheet} onStateChange={setSheet} date={date} />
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
