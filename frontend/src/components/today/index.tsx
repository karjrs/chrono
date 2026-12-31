"use client";

import { BottomNav } from "@components/bottomNav";
import { ClockBig } from "@components/clock/big";
import { Alert, AlertAction } from "@components/common/ui/alert";
import { Button } from "@components/common/ui/button";
import { EmptyDay } from "@components/emptyDay";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useNow } from "@hooks/time/useNow";
import { useRangeLabel } from "@hooks/time/useRangeLabel";
import { useRouter } from "@i18n/navigation";
import { useEntries } from "@services/entries";
import { CATEGORIES } from "@services/entries/consts";
import { useSettings } from "@services/settings";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate, toLocalDate } from "@utils/helpers/localDate";
import { minutesByCategory } from "@utils/helpers/minutesByCategory";
import { getPeriod, periodOffset, shiftPeriod } from "@utils/helpers/period";
import type { Scope } from "@utils/helpers/period/types";
import { getPeriodPlan } from "@utils/helpers/periodPlan";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { wholeHours } from "@utils/helpers/wholeHours";
import { ChevronLeft, ChevronRight } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { useTranslations } from "next-intl";
import { useRef, useState } from "react";
import { TodayCategoryCard } from "./categoryCard";
import { SWIPE_MIN } from "./consts";
import { TodayHeading } from "./heading";
import { SCOPES } from "./heading/consts";
import { TodaySkeleton } from "./skeleton";

// design/Main.dc.html, the clocks: a day, week, month or year, never a future one.
// The range lives in the URL, so "Today" in the bottom menu goes back to today.
export const Today = () => {
  const t = useTranslations("today");
  const rangeLabel = useRangeLabel();
  const router = useRouter();
  const params = useSearchParams();
  const scope: Scope =
    SCOPES.find((value) => value === params.get("range")) ?? "day";
  const offset = Math.min(0, Math.trunc(Number(params.get("offset"))) || 0);
  // Ticks every minute, so after midnight the screen moves to the new day.
  const now = useNow();
  const today = toLocalDate(now);
  const settings = useSettings();
  const weekStart = settings.data?.weekStart ?? 1;
  const period = getPeriod(scope, shiftPeriod(scope, now, offset), weekStart);
  const entries = useEntries({ from: period.from, to: period.to });
  const [sheet, setSheet] = useState(CLOSED_SHEET);
  const swipe = useRef<{ x: number; y: number; at: number }>(undefined);

  const day = scope === "day";
  const live = day && offset === 0;
  const long = scope === "month" || scope === "year";
  const list = entries.data ?? [];
  const minutes = minutesByCategory(list);
  const sum = minutes.reduce((total, value) => total + value, 0);
  const total = long ? wholeHours(sum) : sum;
  const cap = period.days * 1440;
  const sun = getSunTimes(fromLocalDate(period.from));
  const minuteOfDay = now.getHours() * 60 + now.getMinutes();
  const night = minuteOfDay < sun[0] || minuteOfDay >= sun[1];
  const { heading, sub } = rangeLabel(scope, offset, period);

  const go = (next: { scope?: Scope; offset: number }) =>
    router.replace(
      {
        pathname: "/",
        query: { range: next.scope ?? scope, offset: next.offset },
      },
      { scroll: false },
    );
  // A new range keeps the place: from last October to the year it was in.
  const pickScope = (next: Scope) => {
    const first = offset === 0 ? now : fromLocalDate(period.from);
    go({ scope: next, offset: periodOffset(next, now, first, weekStart) });
  };
  const openSheet = (category = sheet.category) =>
    setSheet({ open: true, category });

  return (
    <>
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-3 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(108px+env(safe-area-inset-bottom))]">
        <Header />
        <TodayHeading
          heading={heading}
          sub={sub}
          scope={scope}
          onScope={pickScope}
        />

        {/* Swipe right for the previous period, left for the next one. */}
        <div
          className="flex touch-pan-y flex-col gap-3"
          onPointerDown={(event) => {
            swipe.current = { x: event.clientX, y: event.clientY, at: 0 };
          }}
          onPointerUp={(event) => {
            const start = swipe.current;
            if (!start) return;
            const dx = event.clientX - start.x;
            const dy = event.clientY - start.y;
            if (Math.abs(dx) < SWIPE_MIN || Math.abs(dx) < Math.abs(dy)) return;
            start.at = Date.now();
            if (dx > 0) go({ offset: offset - 1 });
            else if (offset < 0) go({ offset: offset + 1 });
          }}
          // The tap that ends a swipe must not open a category card.
          onClickCapture={(event) => {
            if (Date.now() - (swipe.current?.at ?? 0) < 300)
              event.stopPropagation();
          }}
        >
          {entries.isPending || settings.isPending ? (
            <TodaySkeleton />
          ) : (
            <div className="relative">
              <ClockBig
                minutes={minutes}
                cap={cap}
                total={total}
                sub={t("clock.of", { cap: formatMinutes(cap) })}
                label={t(
                  live
                    ? night
                      ? "clock.labelNight"
                      : "clock.labelDay"
                    : "clock.label",
                  { total: formatMinutes(total), cap: formatMinutes(cap) },
                )}
                icon={day ? (live && night ? "moon" : "sun") : "calendar"}
                sun={day ? sun : undefined}
                now={live ? minuteOfDay : undefined}
              />
              <Button
                type="button"
                variant="card"
                size="icon"
                aria-label={t(`range.previous.${scope}`)}
                onClick={() => go({ offset: offset - 1 })}
                className="absolute top-[98px] -left-2.5"
              >
                <ChevronLeft aria-hidden strokeWidth={2.4} />
              </Button>
              <Button
                type="button"
                variant="card"
                size="icon"
                aria-label={t(`range.next.${scope}`)}
                disabled={offset >= 0}
                onClick={() => go({ offset: offset + 1 })}
                className="absolute top-[98px] -right-2.5"
              >
                <ChevronRight aria-hidden strokeWidth={2.4} />
              </Button>
            </div>
          )}

          {(entries.isError || settings.isError) && (
            <p role="alert" className="text-center text-destructive">
              {t("loadError")}
            </p>
          )}
          {day && sum > 1440 && (
            <Alert kind="problem" role="alert">
              {t("overDay", { total: formatMinutes(sum) })}
              <AlertAction
                onClick={() =>
                  router.push({
                    pathname: "/entries",
                    query: { day: period.from },
                  })
                }
              >
                {t("showEntries")}
              </AlertAction>
            </Alert>
          )}
          {entries.isSuccess &&
            settings.isSuccess &&
            (day && list.length === 0 ? (
              <EmptyDay onAdd={() => openSheet()} />
            ) : (
              <div className="grid grid-cols-2 gap-2.5">
                {settings.data.order.map((category, i) => {
                  const spent = minutes[CATEGORIES.indexOf(category)];
                  return (
                    <TodayCategoryCard
                      key={category}
                      category={category}
                      minutes={long ? wholeHours(spent) : spent}
                      goal={getPeriodPlan({
                        scope,
                        plan: settings.data.planMinutes[category],
                        daysPerWeek: settings.data.daysPerWeek[category],
                        days: period.days,
                      })}
                      rank={i + 1}
                      onPress={() => openSheet(category)}
                    />
                  );
                })}
              </div>
            ))}
        </div>
      </main>

      <BottomNav onAdd={() => openSheet()} />

      {/* A past day adds to that day; a week, month or year adds to today. */}
      <EntrySheet
        state={sheet}
        onStateChange={setSheet}
        date={day ? period.from : today}
      />
    </>
  );
};
