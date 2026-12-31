"use client";

import { Button } from "@components/common/ui/button";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useUpdateEntry } from "@services/entries/update";
import { formatDuration } from "@utils/helpers/formatDuration";
import { useTranslations } from "next-intl";
import type { TodayTimerProps } from "./types";

export const TodayTimer = ({ running, now }: TodayTimerProps) => {
  const t = useTranslations("today.timer");
  const errorMessage = useErrorMessage();
  const updateEntry = useUpdateEntry();

  return (
    <section className="rounded-3xl bg-card p-6">
      <p className="text-sm text-muted-foreground">{running.category}</p>
      <p className="mt-1 text-lg font-medium">{running.activity}</p>
      <p className="mt-4 font-mono text-5xl tabular-nums">
        {formatDuration(now.getTime() - Date.parse(running.startedAt))}
      </p>
      <Button
        type="button"
        variant="destructive"
        disabled={updateEntry.isPending}
        onClick={() =>
          updateEntry.mutate({
            id: running.id,
            endedAt: new Date().toISOString(),
          })
        }
        className="mt-6 h-14 w-full rounded-2xl text-lg font-semibold"
      >
        {t("stop")}
      </Button>
      {updateEntry.isError && (
        <p role="alert" className="mt-3 text-sm text-destructive">
          {errorMessage("unexpected")}
        </p>
      )}
    </section>
  );
};
