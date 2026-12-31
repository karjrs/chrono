"use client";

import { Header } from "@components/header";
import { useEntries } from "@services/entries";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { toLocalDate } from "@utils/helpers/localDate";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { TodayEntryForm } from "./entryForm";
import { TodayEntryList } from "./entryList";

export const Today = () => {
  const t = useTranslations("today");
  const locale = useLocale();
  // shortcut: the day is fixed at mount, so after midnight it needs a reload; switch to a date picker when days become browsable.
  const [mountedAt] = useState(() => new Date());
  const date = toLocalDate(mountedAt);
  const {
    data: entries = [],
    isPending,
    isError,
  } = useEntries({ from: date, to: date });
  const total = entries.reduce((sum, entry) => sum + entry.minutes, 0);

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {mountedAt.toLocaleDateString(locale, {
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
        <span className="font-display text-2xl text-foreground tabular-nums">
          {formatMinutes(total)}
        </span>
      </p>

      <TodayEntryForm date={date} />

      {isPending && (
        <p className="text-center text-muted-foreground">{t("loading")}</p>
      )}
      {isError && (
        <p role="alert" className="text-center text-destructive">
          {t("loadError")}
        </p>
      )}
      {!isPending && !isError && <TodayEntryList entries={entries} />}
    </main>
  );
};
