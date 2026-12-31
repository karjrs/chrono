"use client";

import { Button } from "@components/common/ui/button";
import { useUpdateSettings } from "@services/settings/update";
import { cn } from "@utils/helpers/cn";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { StartRow } from "./row";
import type { StartProps } from "./types";

export const Start = ({ settings }: StartProps) => {
  const t = useTranslations("start");
  const tErrors = useTranslations("errors");
  const updateSettings = useUpdateSettings();
  const [plan, setPlan] = useState(settings.planMinutes);
  const shown = settings.order.filter((c) => !settings.hidden.includes(c));
  const planned = shown.reduce((sum, c) => sum + plan[c], 0);
  const finish = (save: boolean) =>
    updateSettings.mutate(
      save ? { planMinutes: plan, startDone: true } : { startDone: true },
      { onError: () => toast.error(tErrors("unexpected")) },
    );

  return (
    <main
      aria-label={t("label")}
      className="mx-auto flex min-h-dvh w-full max-w-120 flex-col gap-5 px-5 pt-[max(2.25rem,env(safe-area-inset-top))] pb-[max(1.75rem,env(safe-area-inset-bottom))]"
    >
      <div className="text-center">
        <h1 className="mb-2 font-display text-title leading-8.5 font-semibold">
          {t("title")}
        </h1>
        <p className="text-body leading-5.75 font-medium text-muted-foreground">
          {t("sub")}
        </p>
      </div>
      <ul className="flex flex-col gap-2">
        {shown.map((category) => (
          <StartRow
            key={category}
            category={category}
            plan={plan[category]}
            onPlan={(minutes) => setPlan({ ...plan, [category]: minutes })}
          />
        ))}
      </ul>
      <div aria-live="polite" className="text-center">
        <p className="font-display text-xl leading-6.5 font-semibold">
          {t("total", { total: formatMinutes(planned) })}
        </p>
        <p
          className={cn(
            "text-sm leading-5 font-medium",
            planned > 1440 ? "text-destructive" : "text-muted-foreground",
          )}
        >
          {planned > 1440
            ? t("over")
            : planned === 1440
              ? t("full")
              : t("left", { left: formatMinutes(1440 - planned) })}
        </p>
      </div>
      <div className="mt-auto flex flex-col items-center gap-1.5">
        <Button type="button" className="w-full" onClick={() => finish(true)}>
          {t("done")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="min-h-11 w-35"
          onClick={() => finish(false)}
        >
          {t("skip")}
        </Button>
      </div>
    </main>
  );
};
