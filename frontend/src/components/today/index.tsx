"use client";

import { BottomNav } from "@components/bottomNav";
import { ClockBig } from "@components/clock/big";
import { EmptyDay } from "@components/emptyDay";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useNow } from "@hooks/time/useNow";
import { useEntries } from "@services/entries";
import { CATEGORIES } from "@services/entries/consts";
import { useSettings } from "@services/settings";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { toLocalDate } from "@utils/helpers/localDate";
import { minutesByCategory } from "@utils/helpers/minutesByCategory";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { TodayCategoryCard } from "./categoryCard";

export const Today = () => {
  const t = useTranslations("today");
  const locale = useLocale();
  // Ticks every minute, so after midnight the screen moves to the new day.
  const now = useNow();
  const date = toLocalDate(now);
  const entries = useEntries({ from: date, to: date });
  const settings = useSettings();
  const [sheet, setSheet] = useState(CLOSED_SHEET);

  const list = entries.data ?? [];
  const minutes = minutesByCategory(list);
  const total = minutes.reduce((sum, value) => sum + value, 0);
  const sun = getSunTimes(now);
  const minuteOfDay = now.getHours() * 60 + now.getMinutes();
  const night = minuteOfDay < sun[0] || minuteOfDay >= sun[1];
  const weekday = now.toLocaleDateString(locale, {
    weekday: "long",
    day: "numeric",
    month: "long",
  });

  const openSheet = (category = sheet.category) =>
    setSheet({ open: true, category });

  return (
    <>
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-3 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(108px+env(safe-area-inset-bottom))]">
        <Header />

        <div className="text-center">
          <h1 className="font-display text-2xl leading-7 font-semibold">
            {t("heading")}
          </h1>
          <p className="text-sm leading-5 font-semibold text-muted-foreground">
            {weekday.charAt(0).toUpperCase() + weekday.slice(1)}
          </p>
        </div>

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

        {(entries.isPending || settings.isPending) && (
          <p className="text-center text-muted-foreground">{t("loading")}</p>
        )}
        {(entries.isError || settings.isError) && (
          <p role="alert" className="text-center text-destructive">
            {t("loadError")}
          </p>
        )}
        {entries.isSuccess &&
          settings.isSuccess &&
          (list.length === 0 ? (
            <EmptyDay onAdd={() => openSheet()} />
          ) : (
            <div className="grid grid-cols-2 gap-2.5">
              {settings.data.order.map((category, i) => (
                <TodayCategoryCard
                  key={category}
                  category={category}
                  minutes={minutes[CATEGORIES.indexOf(category)]}
                  goal={settings.data.planMinutes[category]}
                  rank={i + 1}
                  onPress={() => openSheet(category)}
                />
              ))}
            </div>
          ))}
      </main>

      <BottomNav onAdd={() => openSheet()} />

      <EntrySheet state={sheet} onStateChange={setSheet} date={date} />
    </>
  );
};
