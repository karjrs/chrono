"use client";

import { BottomNav } from "@components/bottomNav";
import { Alert } from "@components/common/ui/alert";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogTitle,
} from "@components/common/ui/alertDialog";
import { Button } from "@components/common/ui/button";
import { Skeleton } from "@components/common/ui/skeleton";
import { EmptyDay } from "@components/emptyDay";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useDayLabel } from "@hooks/time/useDayLabel";
import { useNow } from "@hooks/time/useNow";
import { useEntries } from "@services/entries";
import { useCreateEntry } from "@services/entries/create";
import { useDeleteEntry } from "@services/entries/delete";
import type { Entry } from "@services/entries/types";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate, shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { periodOffset } from "@utils/helpers/period";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { EntriesMenu } from "./menu";
import { EntriesRow } from "./row";

// design/Wpisy.dc.html: the entries of one day, never a future one.
export const Entries = () => {
  const t = useTranslations("entries");
  const tSheet = useTranslations("entrySheet");
  const tErrors = useTranslations("errors");
  const today = toLocalDate(useNow());
  const dayLabel = useDayLabel(today);
  // Days back from today: 0 = today, -1 = yesterday. Today's warning opens a past day.
  const askedDay = useSearchParams().get("day");
  const [offset, setOffset] = useState(() =>
    askedDay
      ? Math.min(0, periodOffset("day", new Date(), fromLocalDate(askedDay))) ||
        0
      : 0,
  );
  const date = shiftDay(today, offset);
  const entries = useEntries({ from: date, to: date });
  const createEntry = useCreateEntry();
  const deleteEntry = useDeleteEntry();
  const [sheet, setSheet] = useState(CLOSED_SHEET);
  const [menuFor, setMenuFor] = useState<Entry>();
  const [askFor, setAskFor] = useState<Entry>();

  const total = (entries.data ?? []).reduce((sum, e) => sum + e.minutes, 0);
  const failed = () => toast.error(tErrors("unexpected"));
  // Optimistic, so offline too: the list changes and the toast shows at once.
  const repeat = ({ category, name, minutes, note }: Entry) => {
    setMenuFor(undefined);
    createEntry.mutate(
      { id: crypto.randomUUID(), date: today, category, name, minutes, note },
      { onError: failed },
    );
    toast.success(tSheet("repeated", { name }));
  };
  const remove = (entry: Entry) => {
    deleteEntry.mutate(entry.id, { onError: failed });
    toast.success(tSheet("deleted", { name: entry.name }));
  };

  return (
    <>
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-2.5 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(108px+env(safe-area-inset-bottom))]">
        <Header />

        <div className="grid grid-cols-[44px_minmax(0,1fr)_44px] items-center">
          <Button
            type="button"
            variant="card"
            size="icon"
            aria-label={t("previous")}
            onClick={() => setOffset(offset - 1)}
          >
            <ChevronLeft aria-hidden strokeWidth={2.4} />
          </Button>
          <div className="text-center">
            <h1 className="font-display text-2xl leading-7 font-semibold">
              {t("heading")}
            </h1>
            <p className="text-sm leading-5 font-semibold text-muted-foreground">
              {dayLabel(date)}
            </p>
          </div>
          <Button
            type="button"
            variant="card"
            size="icon"
            aria-label={t("next")}
            disabled={offset >= 0}
            onClick={() => setOffset(offset + 1)}
          >
            <ChevronRight aria-hidden strokeWidth={2.4} />
          </Button>
        </div>

        {entries.isPending && (
          <div
            role="status"
            aria-label={t("loading")}
            className="flex flex-col gap-2.5"
          >
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="flex h-[68px] items-center gap-3.5 rounded-row bg-card pr-[18px] pl-3 shadow-lift"
              >
                <Skeleton className="size-11 rounded-2xl" />
                <div className="flex flex-1 flex-col gap-[9px]">
                  <Skeleton className="h-[13px] w-[120px]" />
                  <Skeleton className="h-[11px] w-[70px]" />
                </div>
                <Skeleton className="h-[13px] w-14" />
              </div>
            ))}
          </div>
        )}
        {total > 1440 && (
          <Alert kind="problem" role="alert">
            {t("overDay", { total: formatMinutes(total) })}
          </Alert>
        )}
        {entries.isError && (
          <p role="alert" className="text-center text-destructive">
            {t("loadError")}
          </p>
        )}
        {entries.isSuccess &&
          (entries.data.length === 0 ? (
            <EmptyDay onAdd={() => setSheet({ ...sheet, open: true })} />
          ) : (
            <ul className="flex flex-col gap-2.5">
              {entries.data.map((entry) => (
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
        onRepeat={repeat}
        onRemove={(entry) => {
          setMenuFor(undefined);
          setAskFor(entry);
        }}
      />
      <AlertDialog
        open={!!askFor}
        onOpenChange={(open) => !open && setAskFor(undefined)}
      >
        <AlertDialogContent>
          <AlertDialogTitle>{tSheet("form.deleteTitle")}</AlertDialogTitle>
          <AlertDialogDescription>
            {tSheet("form.deleteText")}
          </AlertDialogDescription>
          <AlertDialogFooter>
            <AlertDialogCancel asChild>
              <Button type="button" variant="secondary">
                {tSheet("form.cancel")}
              </Button>
            </AlertDialogCancel>
            <AlertDialogAction asChild>
              <Button
                type="button"
                variant="destructive"
                onClick={() => askFor && remove(askFor)}
              >
                {tSheet("form.delete")}
              </Button>
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </>
  );
};
