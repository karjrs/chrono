"use client";

import {
  RadioGroup,
  RadioGroupItem,
} from "@components/common/inputs/radioGroup";
import { Button } from "@components/common/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@components/common/ui/sheet";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useAskRoutine } from "@hooks/entries/useAskRoutine";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { useDayLabel } from "@hooks/time/useDayLabel";
import type { Entry } from "@services/entries/types";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { toLocalDate } from "@utils/helpers/localDate";
import { timeOn } from "@utils/helpers/span";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { EntrySheetForm } from "./form";
import { EntrySheetRoutines } from "./routines";
import type { EntrySheetProps } from "./types";

export const EntrySheet = ({ state, onStateChange, date }: EntrySheetProps) => {
  const t = useTranslations("entrySheet");
  const today = toLocalDate();
  const dayLabel = useDayLabel(today);
  const removeEntry = useRemoveEntry();
  const settings = useSettings().data;
  const hidden = settings?.hidden;
  const routines = useSaved().data ?? [];
  const addSaved = useAddSaved();
  const askRoutine = useAskRoutine();
  const [mode, setMode] = useState<"routines" | "other">("routines");
  // "New routine" from the list: its form, then back to the list.
  const [inner, setInner] = useState<"new">();
  const [wasOpen, setWasOpen] = useState(state.open);
  if (state.open !== wasOpen) {
    setWasOpen(state.open);
    if (state.open) {
      setMode(routines.length && !state.direct ? "routines" : "other");
      setInner(undefined);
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
  const close = (open: boolean) => {
    if (!open && inner) setInner(undefined);
    else onStateChange({ ...state, open });
  };
  const remove = (entry: Entry) => {
    onStateChange({ ...state, open: false });
    removeEntry(entry);
  };

  return (
    <Sheet open={state.open} onOpenChange={close}>
      <SheetContent>
        <div className="flex items-center justify-between">
          <SheetTitle>
            {t(
              routine
                ? routine === "new"
                  ? "routineNew"
                  : "routineTitle"
                : state.entry
                  ? "editTitle"
                  : "title",
            )}
          </SheetTitle>
          <Button
            type="button"
            variant="soft"
            size="icon"
            aria-label={t("close")}
            onClick={() => close(false)}
          >
            <X aria-hidden />
          </Button>
        </div>
        {switchable && (
          <RadioGroup
            aria-label={t("mode.label")}
            value={mode}
            onValueChange={(value) => setMode(value as typeof mode)}
          >
            {(["routines", "other"] as const).map((value) => (
              <RadioGroupItem key={value} value={value}>
                {t(`mode.${value}`)}
              </RadioGroupItem>
            ))}
          </RadioGroup>
        )}
        {switchable && mode === "routines" && (
          <EntrySheetRoutines
            items={routines}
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
            key={routine ? "routine" : "entry"}
            date={date}
            category={state.category}
            hidden={hidden}
            entryType={settings?.entryType}
            weekStart={settings?.weekStart}
            entry={state.entry}
            routine={routine}
            onSaved={(entry, change) =>
              change === "added" && askRoutine(entry)
                ? onStateChange({ open: false, category: entry.category })
                : saved(entry, change)
            }
            onDelete={remove}
            onRoutine={routineDone}
          />
        </div>
      </SheetContent>
    </Sheet>
  );
};
