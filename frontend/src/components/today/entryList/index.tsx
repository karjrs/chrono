"use client";

import { Button } from "@components/common/ui/button";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useDeleteEntry } from "@services/entries/delete";
import { getEntryDuration } from "@utils/helpers/entryDuration";
import { formatDuration } from "@utils/helpers/formatDuration";
import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import type { TodayEntryListProps } from "./types";

export const TodayEntryList = ({
  entries,
  now,
  range,
}: TodayEntryListProps) => {
  const t = useTranslations("today");
  const locale = useLocale();
  const errorMessage = useErrorMessage();
  const deleteEntry = useDeleteEntry();
  const formatTime = (iso: string) =>
    new Date(iso).toLocaleTimeString(locale, {
      hour: "2-digit",
      minute: "2-digit",
    });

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
              <p className="truncate font-medium">{entry.activity}</p>
              <p className="text-sm text-muted-foreground">
                {entry.category} · {formatTime(entry.startedAt)}–
                {entry.endedAt ? formatTime(entry.endedAt) : t("now")}
              </p>
            </div>
            <span className="font-mono tabular-nums">
              {formatDuration(getEntryDuration(entry, now, range))}
            </span>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("delete", { activity: entry.activity })}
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
