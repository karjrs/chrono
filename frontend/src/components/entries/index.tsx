"use client";

import { BottomNav } from "@components/bottomNav";
import { ClockDay } from "@components/clock/day";
import { Skeleton } from "@components/common/ui/skeleton";
import { DayTop } from "@components/dayTop";
import { EmptyDay } from "@components/emptyDay";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useEntryActions } from "@hooks/entries/useEntryActions";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { useNow } from "@hooks/time/useNow";
import { useRangeLabel } from "@hooks/time/useRangeLabel";
import { useSharedDay } from "@hooks/time/useSharedDay";
import { useEntries } from "@services/entries";
import type { Entry } from "@services/entries/types";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { minutesByCategory } from "@utils/helpers/minutesByCategory";
import { getPeriod, periodOffset } from "@utils/helpers/period";
import { splitDay } from "@utils/helpers/span";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { EntriesGroup } from "./group";
import { EntriesMenu } from "./menu";

export const Entries = () => {
  const t = useTranslations("entries");
  const now = useNow();
  const today = toLocalDate(now);
  const rangeLabel = useRangeLabel();
  const askedDay = useSearchParams().get("day");
  const [date, setDate] = useSharedDay(today, false, askedDay);
  const offset = periodOffset("day", now, fromLocalDate(date));
  const period = getPeriod("day", fromLocalDate(date));
  const { heading, sub } = rangeLabel("day", offset, period);
  const settings = useSettings();
  const categories = useCategoryInfo();
  const entries = useEntries({ from: date, to: date });
  const next = useEntries({ from: shiftDay(date, 1), to: shiftDay(date, 1) });
  const own = entries.data ?? [];
  const list = splitDay(own, next.data ?? []);
  // A part of an entry over midnight edits the whole entry.
  const whole = (entry: Entry) =>
    [...own, ...(next.data ?? [])].find((other) => other.id === entry.id) ??
    entry;
  const groups = (settings.data?.order ?? [])
    .map((category) => ({
      category,
      own: list.filter((entry) => entry.category === category),
    }))
    .filter((group) => group.own.length > 0);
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
        <Header title={tCommon("nav.entries")} />

        <DayTop
          heading={heading}
          sub={sub}
          onStep={(step) => setDate(shiftDay(date, step))}
          atEnd={offset >= 0}
        >
          <ClockDay
            date={date}
            now={now}
            categories={categories.ids}
            minutes={minutesByCategory(list, categories.ids)}
          />
        </DayTop>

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
            <>
              <h2 className="text-sm leading-5 font-semibold text-muted-foreground">
                {t("byCategory")}
              </h2>
              {groups.map(({ category, own }) => (
                <EntriesGroup
                  key={category}
                  category={category}
                  entries={own}
                  onEdit={(entry) =>
                    setSheet({
                      open: true,
                      category: entry.category,
                      entry: whole(entry),
                    })
                  }
                  onMore={(entry) => setMenuFor(whole(entry))}
                />
              ))}
            </>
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
