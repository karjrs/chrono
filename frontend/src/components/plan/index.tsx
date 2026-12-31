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
  const visible =
    settings.data?.order.filter(
      (category) => !settings.data.hidden.includes(category),
    ) ?? [];
  const move = (order: Category[], a: Category, b: Category) => {
    const next = [...order];
    const [from, to] = [next.indexOf(a), next.indexOf(b)];
    [next[from], next[to]] = [next[to], next[from]];
    save({ order: next });
  };
  const planned = settings.data
    ? visible.reduce((sum, c) => sum + settings.data.planMinutes[c], 0)
    : 0;

  return (
    <>
      <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-2.5 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]">
        <Header title={t("heading")} />
        <p
          aria-live="polite"
          className="text-center text-body leading-5.5 font-semibold text-muted-foreground"
        >
          {t("sub")}
        </p>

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
              {visible.map((category, i) => (
                <PlanRow
                  key={category}
                  category={category}
                  rank={i + 1}
                  plan={settings.data.planMinutes[category]}
                  daysPerWeek={settings.data.daysPerWeek[category]}
                  first={i === 0}
                  last={i === visible.length - 1}
                  onUp={() =>
                    move(settings.data.order, category, visible[i - 1])
                  }
                  onDown={() =>
                    move(settings.data.order, category, visible[i + 1])
                  }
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
