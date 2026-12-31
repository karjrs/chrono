"use client";

import { Button } from "@components/common/ui/button";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useDeleteEntry } from "@services/entries/delete";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { TodayEntryListProps } from "./types";

export const TodayEntryList = ({ entries, onEdit }: TodayEntryListProps) => {
  const t = useTranslations("today");
  const tCategory = useTranslations("common.categories");
  const errorMessage = useErrorMessage();
  const deleteEntry = useDeleteEntry();
  if (entries.length === 0) return null;

  return (
    <>
      {deleteEntry.isError && (
        <p role="alert" className="text-center text-sm text-destructive">
          {errorMessage("unexpected")}
        </p>
      )}
      <ul className="flex flex-col divide-y divide-border">
        {entries.toReversed().map((entry) => (
          <li key={entry.id} className="flex items-center gap-3 py-3">
            <button
              type="button"
              aria-label={t("edit", { name: entry.name })}
              onClick={() => onEdit(entry)}
              className="min-h-11 min-w-0 flex-1 text-left outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <p className="truncate font-medium">{entry.name}</p>
              <p className="text-sm text-muted-foreground">
                {tCategory(entry.category)}
              </p>
            </button>
            <span className="tabular-nums">{formatMinutes(entry.minutes)}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("delete", { name: entry.name })}
              disabled={deleteEntry.isPending}
              onClick={() => deleteEntry.mutate(entry.id)}
              className="text-muted-foreground"
            >
              <X aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
};
