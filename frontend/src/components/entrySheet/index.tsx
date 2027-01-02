"use client";

import { Segmented, SegmentedItem } from "@components/common/inputs/segmented";
import { BottomSheet } from "@components/common/ui/bottomSheet";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useAskRoutine } from "@hooks/entries/useAskRoutine";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { useDayLabel } from "@hooks/time/useDayLabel";
import { useTimeText } from "@hooks/time/useTimeText";
import type { Entry } from "@services/entries/types";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { pickVars } from "@utils/helpers/categoryVars";
import { clearDraft, readDraft, saveDraft } from "@utils/helpers/draft";
import type { EntryDraft } from "@utils/helpers/draft/types";
import { toLocalDate } from "@utils/helpers/localDate";
import { timeOn } from "@utils/helpers/span";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { EntrySheetForm } from "./form";
import type { EntryPick } from "./form/types";
import { EntrySheetRoutines } from "./routines";
import type { EntrySheetProps } from "./types";

export const EntrySheet = ({ state, onStateChange, date }: EntrySheetProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("entrySheet");
  const tTime = useTranslations("common.timePicker");
  const today = toLocalDate();
  const dayLabel = useDayLabel(today);
  const removeEntry = useRemoveEntry();
  const settings = useSettings().data;
  const hidden = settings?.hidden;
  const routines = (useSaved().data ?? []).filter(
    (routine) => !state.only || routine.category === state.category,
  );
  const addSaved = useAddSaved();
  const askRoutine = useAskRoutine();
  const [mode, setMode] = useState<"routines" | "other">("routines");
  // "New routine" from the list: its form, then back to the list.
  const [inner, setInner] = useState<"new">();
  const [picking, setPicking] = useState<EntryPick>();
  const { ids } = useCategoryInfo();
  const [draft, setDraft] = useState<EntryDraft>();
  // Bumped by "Clear": a fresh form.
  const [fresh, setFresh] = useState(0);
  const [wasOpen, setWasOpen] = useState(state.open);
  if (state.open !== wasOpen) {
    setWasOpen(state.open);
    if (state.open) {
      const stored =
        state.entry || state.routine || !ids.length ? undefined : readDraft();
      // Gone with its category, or for another one's preview.
      const lost =
        stored &&
        (!ids.includes(stored.category) ||
          !!hidden?.includes(stored.category) ||
          (state.only && stored.category !== state.category));
      if (lost) clearDraft();
      const kept = lost ? undefined : stored;
      setDraft(kept);
      setMode(routines.length && !kept ? "routines" : "other");
      setInner(undefined);
      setPicking(undefined);
    }
  }
  const routine = state.routine ?? inner;
  const switchable = !state.entry && !routine;

  const saved = (
    entry: Pick<Entry, "category" | "name" | "minutes" | "date">,
    change: "added" | "saved",
  ) => {
    onStateChange({ open: false, category: entry.category });
    const values = {
      name: entry.name,
      duration: formatMinutes(entry.minutes),
      day: dayLabel(entry.date).toLowerCase(),
    };
    toast.success(
      entry.date === today ? t(change, values) : t(`${change}On`, values),
    );
  };
  const routineDone = (name: string, change: "added" | "saved" | "deleted") => {
    toast.success(
      t(change === "deleted" ? "routineDeleted" : "routineSaved", { name }),
    );
    if (inner) setInner(undefined);
    else onStateChange({ ...state, open: false });
  };
  const close = () => {
    if (picking) setPicking(undefined);
    else if (inner) setInner(undefined);
    else onStateChange({ ...state, open: false });
  };
  const remove = (entry: Entry) => {
    onStateChange({ ...state, open: false });
    removeEntry(entry);
  };

  return (
    <BottomSheet
      open={state.open}
      onClose={close}
      page={picking ?? (routine ? "routine" : mode)}
      heading={
        picking === "length"
          ? tTime("length")
          : picking === "hours"
            ? tTime("hoursTitle")
            : t(
                picking
                  ? "pickDay"
                  : routine
                    ? routine === "new"
                      ? "routineNew"
                      : "routineTitle"
                    : state.entry
                      ? "editTitle"
                      : "title",
              )
      }
    >
      <div className="flex flex-col gap-3.5">
        {switchable && !picking && (
          <Segmented
            aria-label={t("mode.label")}
            value={mode}
            onValueChange={(value) => setMode(value as typeof mode)}
            // Inside one category the switch wears its colour.
            style={state.only ? pickVars(state.category) : undefined}
            className="h-12 p-0.5"
          >
            {(["routines", "other"] as const).map((value) => (
              <SegmentedItem key={value} value={value} className="text-sm">
                {t(`mode.${value}`)}
              </SegmentedItem>
            ))}
          </Segmented>
        )}
        {switchable && draft && mode === "other" && (
          <div className="-my-1 flex min-h-11 items-center justify-between gap-3 text-sm leading-5">
            <span role="status" className="font-semibold text-muted-foreground">
              {t("draft")}
            </span>
            <Button
              type="button"
              variant="ghost"
              onClick={() => {
                clearDraft();
                setDraft(undefined);
                setFresh(fresh + 1);
              }}
              className="-mr-2 min-h-11 px-2 text-sm"
            >
              {t("clearDraft")}
            </Button>
          </div>
        )}
        {switchable && mode === "routines" && (
          <EntrySheetRoutines
            items={routines}
            names={!state.only}
            date={date}
            day={date === today ? "" : dayLabel(date).toLowerCase()}
            onPick={(item) => {
              addSaved([item], date);
              saved(
                { ...item, date, minutes: timeOn(date, item).minutes },
                "added",
              );
            }}
            onNew={() => setInner("new")}
          />
        )}
        {/* Kept while the routines show, so what was typed survives. */}
        <div hidden={switchable && mode === "routines"}>
          <EntrySheetForm
            key={routine ? "routine" : `entry-${fresh}`}
            date={date}
            category={state.category}
            hidden={hidden}
            entryType={settings?.entryType}
            weekStart={settings?.weekStart}
            entry={state.entry}
            routine={routine}
            draft={switchable ? draft : undefined}
            onDraft={switchable ? saveDraft : undefined}
            onSaved={(entry, change) => {
              if (change === "added") clearDraft();
              if (change === "added" && askRoutine(entry))
                onStateChange({ open: false, category: entry.category });
              else saved(entry, change);
            }}
            onDelete={remove}
            onRoutine={routineDone}
            picking={picking}
            onPicking={setPicking}
          />
        </div>
      </div>
    </BottomSheet>
  );
};
