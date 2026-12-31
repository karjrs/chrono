"use client";

import { Button } from "@components/common/ui/button";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useDeleteEntry } from "@services/entries/delete";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { TodayEntryListProps } from "./types";

export const TodayEntryList = ({ entries }: TodayEntryListProps) => {
  const t = useTranslations("today");
  const tCategory = useTranslations("common.categories");
  const errorMessage = useErrorMessage();
  const deleteEntry = useDeleteEntry();
  if (entries.length === 0) {
    return (
      <p className="py-8 text-center text-muted-foreground">{t("empty")}</p>
    );
  }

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
            <div className="min-w-0 flex-1">
              <p className="truncate font-medium">{entry.name}</p>
              <p className="text-sm text-muted-foreground">
                {tCategory(entry.category)}
              </p>
            </div>
            <span className="tabular-nums">{formatMinutes(entry.minutes)}</span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("delete", { name: entry.name })}
              disabled={deleteEntry.isPending}
              onClick={() => deleteEntry.mutate(entry.id)}
              className="size-11 rounded-full text-muted-foreground"
            >
              <X aria-hidden />
            </Button>
          </li>
        ))}
      </ul>
    </>
  );
};
