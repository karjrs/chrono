"use client";

import { ClockBig } from "@components/clock/big";
import { Header } from "@components/header";
import { useNow } from "@hooks/time/useNow";
import { useEntries } from "@services/entries";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { toLocalDate } from "@utils/helpers/localDate";
import { minutesByCategory } from "@utils/helpers/minutesByCategory";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { useLocale, useTranslations } from "next-intl";
import { TodayEntryForm } from "./entryForm";
import { TodayEntryList } from "./entryList";

export const Today = () => {
  const t = useTranslations("today");
  const locale = useLocale();
  // Ticks every minute, so after midnight the screen moves to the new day.
  const now = useNow();
  const date = toLocalDate(now);
  const {
    data: entries = [],
    isPending,
    isError,
  } = useEntries({ from: date, to: date });
  const minutes = minutesByCategory(entries);
  const total = minutes.reduce((sum, value) => sum + value, 0);
  const sun = getSunTimes(now);
  const minuteOfDay = now.getHours() * 60 + now.getMinutes();
  const night = minuteOfDay < sun[0] || minuteOfDay >= sun[1];

  return (
    <main className="mx-auto flex w-full max-w-md flex-1 flex-col gap-6 px-4 pt-[max(1.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))]">
      <header className="flex items-end justify-between">
        <div>
          <p className="text-sm text-muted-foreground">
            {now.toLocaleDateString(locale, {
              weekday: "long",
              day: "numeric",
              month: "long",
            })}
          </p>
          <h1 className="text-2xl font-semibold">{t("heading")}</h1>
        </div>
        <Header />
      </header>

      <ClockBig
        minutes={minutes}
        cap={1440}
        total={total}
        sub={t("clock.of", { cap: formatMinutes(1440) })}
        label={t(night ? "clock.labelNight" : "clock.labelDay", {
          total: formatMinutes(total),
          cap: formatMinutes(1440),
        })}
        icon={night ? "moon" : "sun"}
        sun={sun}
        now={minuteOfDay}
      />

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
