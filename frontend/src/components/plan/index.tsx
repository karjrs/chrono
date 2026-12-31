"use client";

import { BottomNav } from "@components/bottomNav";
import { Alert } from "@components/common/ui/alert";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useNow } from "@hooks/time/useNow";
import type { Category } from "@services/entries/types";
import { useSettings } from "@services/settings";
import { useUpdateSettings } from "@services/settings/update";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { toLocalDate } from "@utils/helpers/localDate";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { PlanRow } from "./row";

// design/Main.dc.html, Plan section: daily plan and priority per category.
export const Plan = () => {
  const t = useTranslations("plan");
  const tErrors = useTranslations("errors");
  const today = toLocalDate(useNow());
  const settings = useSettings();
  const updateSettings = useUpdateSettings();
  const [sheet, setSheet] = useState(CLOSED_SHEET);

  const save = (changes: Parameters<typeof updateSettings.mutate>[0]) =>
    updateSettings.mutate(changes, {
      onError: () => toast.error(tErrors("unexpected")),
    });
  const move = (order: Category[], from: number, to: number) => {
    const next = [...order];
    [next[from], next[to]] = [next[to], next[from]];
    save({ order: next });
  };
  const planned = settings.data
    ? Object.values(settings.data.planMinutes).reduce((a, b) => a + b, 0)
    : 0;

  return (
    <>
      <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-2.5 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(108px+env(safe-area-inset-bottom))]">
        <Header />

        <div className="text-center">
          <h1 className="font-display text-2xl leading-7 font-semibold">
            {t("heading")}
          </h1>
          <p className="text-sm leading-5 font-semibold text-muted-foreground">
            {t("sub")}
          </p>
        </div>

        {settings.isPending && (
          <p className="text-center text-muted-foreground">{t("loading")}</p>
        )}
        {settings.isError && (
          <p role="alert" className="text-center text-destructive">
            {t("loadError")}
          </p>
        )}
        {settings.isSuccess && (
          <>
            {planned > 24 * 60 && (
              <Alert kind="problem" role="alert">
                {t("tooMuch", { total: formatMinutes(planned) })}
              </Alert>
            )}
            <ol className="flex flex-col gap-2.5">
              {settings.data.order.map((category, i, order) => (
                <PlanRow
                  key={category}
                  category={category}
                  rank={i + 1}
                  plan={settings.data.planMinutes[category]}
                  daysPerWeek={settings.data.daysPerWeek[category]}
                  first={i === 0}
                  last={i === order.length - 1}
                  onUp={() => move(order, i, i - 1)}
                  onDown={() => move(order, i, i + 1)}
                  onPlan={(minutes) =>
                    save({ planMinutes: { [category]: minutes } })
                  }
                />
              ))}
            </ol>
          </>
        )}
      </main>

      <BottomNav
        onAdd={() => setSheet({ open: true, category: sheet.category })}
      />
      <EntrySheet state={sheet} onStateChange={setSheet} date={today} />
    </>
  );
};
