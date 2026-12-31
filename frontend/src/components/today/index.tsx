"use client";

import { BottomNav } from "@components/bottomNav";
import { ClockBig } from "@components/clock/big";
import { Button } from "@components/common/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@components/common/ui/sheet";
import { EmptyDay } from "@components/emptyDay";
import { Header } from "@components/header";
import { useNow } from "@hooks/time/useNow";
import { useEntries } from "@services/entries";
import { CATEGORIES } from "@services/entries/consts";
import type { Category, Entry } from "@services/entries/types";
import { useSettings } from "@services/settings";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { toLocalDate } from "@utils/helpers/localDate";
import { minutesByCategory } from "@utils/helpers/minutesByCategory";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { X } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { TodayCategoryCard } from "./categoryCard";
import { TodayEntryForm } from "./entryForm";
import { TodayEntryList } from "./entryList";

export const Today = () => {
  const t = useTranslations("today");
  const locale = useLocale();
  // Ticks every minute, so after midnight the screen moves to the new day.
  const now = useNow();
  const date = toLocalDate(now);
  const entries = useEntries({ from: date, to: date });
  const settings = useSettings();
  // The add button reopens the sheet on the last category used.
  const [sheet, setSheet] = useState<{
    open: boolean;
    category: Category;
    entry?: Entry;
  }>({ open: false, category: CATEGORIES[0] });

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
  const edit = (entry: Entry) =>
    setSheet({ open: true, category: entry.category, entry });
  // "yesterday" or "Tuesday, 29 December", for a toast about another day.
  const dayLabel = (day: string) => {
    const [y, m, d] = day.split("-").map(Number);
    const yesterday = new Date(now);
    yesterday.setDate(yesterday.getDate() - 1);
    return day === toLocalDate(yesterday)
      ? t("yesterday")
      : new Date(y, m - 1, d).toLocaleDateString(locale, {
          weekday: "long",
          day: "numeric",
          month: "long",
        });
  };
  const saved = (entry: Entry, change: "added" | "saved") => {
    setSheet({ open: false, category: entry.category });
    const values = {
      name: entry.name,
      duration: formatMinutes(entry.minutes),
      day: dayLabel(entry.date),
    };
    toast.success(
      entry.date === date ? t(change, values) : t(`${change}On`, values),
    );
  };
  const deleted = (entry: Entry) => {
    setSheet((current) => ({ ...current, open: false }));
    toast.success(t("deleted", { name: entry.name }));
  };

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
            <>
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
              {/* shortcut: the day's entries stay here until the Entries screen exists (step 5.3). */}
              <TodayEntryList entries={list} onEdit={edit} />
            </>
          ))}
      </main>

      <BottomNav onAdd={() => openSheet()} />

      <Sheet
        open={sheet.open}
        onOpenChange={(open) => setSheet((current) => ({ ...current, open }))}
      >
        <SheetContent>
          <div className="flex items-center justify-between">
            <SheetTitle>
              {t(sheet.entry ? "sheet.editTitle" : "sheet.title")}
            </SheetTitle>
            <SheetClose asChild>
              <Button
                type="button"
                variant="soft"
                size="icon"
                aria-label={t("sheet.close")}
              >
                <X aria-hidden />
              </Button>
            </SheetClose>
          </div>
          <TodayEntryForm
            date={date}
            category={sheet.category}
            entry={sheet.entry}
            onSaved={saved}
            onDeleted={deleted}
          />
        </SheetContent>
      </Sheet>
    </>
  );
};
