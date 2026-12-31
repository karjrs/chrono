"use client";

import { Button } from "@components/common/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@components/common/ui/sheet";
import { useRemoveEntry } from "@hooks/entries/useRemoveEntry";
import { useDayLabel } from "@hooks/time/useDayLabel";
import type { Entry } from "@services/entries/types";
import { useSaved } from "@services/saved";
import { useSettings } from "@services/settings";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { toLocalDate } from "@utils/helpers/localDate";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { EntrySheetForm } from "./form";
import type { EntrySheetProps } from "./types";

export const EntrySheet = ({ state, onStateChange, date }: EntrySheetProps) => {
  const t = useTranslations("entrySheet");
  const dayLabel = useDayLabel(toLocalDate());
  const removeEntry = useRemoveEntry();
  const hidden = useSettings().data?.hidden;
  const savedEntries = useSaved().data;

  const saved = (entry: Entry, change: "added" | "saved") => {
    onStateChange({ open: false, category: entry.category });
    const values = {
      name: entry.name,
      duration: formatMinutes(entry.minutes),
      day: dayLabel(entry.date).toLowerCase(),
    };
    toast.success(
      entry.date === date ? t(change, values) : t(`${change}On`, values),
    );
  };
  const remove = (entry: Entry) => {
    onStateChange({ ...state, open: false });
    removeEntry(entry);
  };

  return (
    <Sheet
      open={state.open}
      onOpenChange={(open) => onStateChange({ ...state, open })}
    >
      <SheetContent>
        <div className="flex items-center justify-between">
          <SheetTitle>{t(state.entry ? "editTitle" : "title")}</SheetTitle>
          <SheetClose asChild>
            <Button
              type="button"
              variant="soft"
              size="icon"
              aria-label={t("close")}
            >
              <X aria-hidden />
            </Button>
          </SheetClose>
        </div>
        <EntrySheetForm
          date={date}
          category={state.category}
          hidden={hidden}
          saved={savedEntries}
          entry={state.entry}
          onSaved={saved}
          onDelete={remove}
        />
      </SheetContent>
    </Sheet>
  );
};
