"use client";

import { Header } from "@components/header";
import { useNow } from "@hooks/time/useNow";
import { useEntries } from "@services/entries";
import { getDayRange } from "@utils/helpers/dayRange";
import { getEntryDuration } from "@utils/helpers/entryDuration";
import { formatDuration } from "@utils/helpers/formatDuration";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { TodayEntryList } from "./entryList";
import { TodayStartForm } from "./startForm";
import { TodayTimer } from "./timer";

export const Today = () => {
  const t = useTranslations("today");
  const locale = useLocale();
  // shortcut: the day is fixed at mount, so after midnight it needs a reload; switch to a date picker when days become browsable.
  const [range] = useState(() => getDayRange());
  const { data: entries = [], isPending, isError } = useEntries(range);
  const running = entries.find((entry) => !entry.endedAt);
  const now = useNow(Boolean(running));
  const total = entries.reduce(
    (sum, entry) => sum + getEntryDuration(entry, now, range),
    0,
  );
  const categories = [...new Set(entries.map((entry) => entry.category))];

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {range.from.toLocaleDateString(locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
          <h1 className="text-2xl font-semibold">{t("heading")}</h1>
        </div>
        <Header />
      </header>

      <p className="flex items-baseline justify-between text-muted-foreground">
        {t("total")}
        <span className="font-mono text-2xl text-foreground tabular-nums">
          {formatDuration(total)}
        </span>
      </p>

      {running ? (
        <TodayTimer running={running} now={now} />
      ) : (
        <TodayStartForm categories={categories} />
      )}

      {isPending && (
        <p className="text-center text-muted-foreground">{t("loading")}</p>
      )}
      {isError && (
        <p role="alert" className="text-center text-destructive">
          {t("loadError")}
        </p>
      )}
      {!isPending && !isError && (
        <TodayEntryList entries={entries} now={now} range={range} />
      )}
    </main>
  );
};
