"use client";

import { CATEGORY_COLORS } from "@components/category/consts";
import { CategorySheet } from "@components/categorySheet";
import { Button } from "@components/common/ui/button";
import { PLAN_MAX, PLAN_MIN, PLAN_STEP } from "@components/plan/consts";
import { useTimeText } from "@hooks/time/useTimeText";
import { FIRST_DAY_KEY } from "@services/entries/consts";
import { useSetPlan } from "@services/plans/set";
import { useCreateSaved } from "@services/saved/create";
import type { SettingsChanges } from "@services/settings/types";
import { useUpdateSettings } from "@services/settings/update";
import { shiftDay } from "@utils/helpers/localDate";
import { planOn } from "@utils/helpers/periodPlan";
import { spanMinutes } from "@utils/helpers/span";
import { Plus } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { StartRow } from "./row";
import { StartSleep } from "./sleep";
import type { StartSleepNight } from "./sleep/types";
import type { StartProps } from "./types";

const EVERY_DAY = [1, 2, 3, 4, 5, 6, 7];

export const Start = ({ settings, plans, today }: StartProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("start");
  const tErrors = useTranslations("errors");
  const tPlan = useTranslations("plan");
  const tCategory = useTranslations("category");
  const updateSettings = useUpdateSettings();
  const setPlanOf = useSetPlan();
  const createSaved = useCreateSaved();
  const [step, setStep] = useState<1 | 2>(1);
  const [adding, setAdding] = useState(false);
  // Changes kept until the end; categories added meanwhile come from the plans.
  const [edited, setEdited] = useState<Record<string, number>>({});
  const [off, setOff] = useState(settings.hidden);
  const { order } = settings;
  const shown = order.filter((c) => !off.includes(c));
  const plan = (c: string) =>
    edited[c] ?? planOn(plans, c, today)?.minutes ?? 0;
  const planned = shown.reduce((sum, c) => sum + plan(c), 0);
  const sleep = shown.includes("sleep");
  const onError = () => toast.error(tErrors("unexpected"));

  const flip = (category: string) => {
    if (!off.includes(category) && shown.length === 1)
      return toast.info(tPlan("oneCategory"));
    setOff(
      off.includes(category)
        ? off.filter((other) => other !== category)
        : [...off, category],
    );
  };
  const finish = (night?: StartSleepNight) => {
    const minutes = { ...edited };
    if (night) {
      const length = spanMinutes(today, night.from, night.to);
      minutes.sleep = Math.min(
        PLAN_MAX,
        Math.max(PLAN_MIN, Math.round(length / PLAN_STEP) * PLAN_STEP),
      );
      createSaved.mutate(
        {
          id: crypto.randomUUID(),
          category: "sleep",
          name: t("sleep.name"),
          minutes: length,
          from: night.from,
          to: night.to,
          auto: night.auto
            ? { days: EVERY_DAY, since: shiftDay(today, 1), doneTo: today }
            : null,
        },
        { onError },
      );
    }
    for (const [category, value] of Object.entries(minutes)) {
      const template = planOn(plans, category, today);
      if (template && template.minutes !== value) {
        setPlanOf.mutate(
          { category, days: template.days, from: today, minutes: value },
          { onError },
        );
      }
    }
    localStorage.setItem(FIRST_DAY_KEY, "1");
    const changes: SettingsChanges = { startDone: true };
    if (off.join() !== settings.hidden.join()) changes.hidden = off;
    updateSettings.mutate(changes, { onError });
  };

  return (
    <main
      aria-label={t("label")}
      className="mx-auto flex min-h-dvh w-full max-w-120 flex-col gap-5 px-5 pt-[max(1.75rem,env(safe-area-inset-top))] pb-[max(1.25rem,env(safe-area-inset-bottom))]"
    >
      <div className="text-center">
        <p className="mb-2.5 text-sm leading-5 font-semibold text-muted-foreground">
          {t("step", { step, of: sleep ? 2 : 1 })}
        </p>
        <h1 className="mb-2 font-display text-title leading-8.5 font-semibold text-balance">
          {t(step === 1 ? "title" : "sleep.title")}
        </h1>
        <p className="text-body leading-5.75 font-medium text-pretty text-muted-foreground">
          {t(step === 1 ? "sub" : "sleep.sub")}
        </p>
      </div>
      {step === 2 ? (
        <StartSleep today={today} onDone={finish} />
      ) : (
        <>
          <ul className="flex flex-col gap-2">
            {order.map((category) => (
              <StartRow
                key={category}
                category={category}
                plan={plan(category)}
                on={!off.includes(category)}
                onFlip={() => flip(category)}
                onPlan={(minutes) =>
                  setEdited({ ...edited, [category]: minutes })
                }
              />
            ))}
          </ul>
          <Button
            type="button"
            variant="secondary"
            onClick={() =>
              order.length >= CATEGORY_COLORS.length
                ? toast.info(tCategory("full", { max: CATEGORY_COLORS.length }))
                : setAdding(true)
            }
          >
            <Plus aria-hidden />
            {t("addOwn")}
          </Button>
          <div aria-live="polite" className="text-center">
            <p className="font-display text-xl leading-6.5 font-semibold">
              {t("total", { total: formatMinutes(planned) })}
            </p>
            <p className="text-sm leading-5 font-medium text-muted-foreground">
              {planned >= 1440
                ? t("full")
                : t("left", { left: formatMinutes(1440 - planned) })}
            </p>
          </div>
          <div className="sticky bottom-0 mt-auto flex flex-col items-center gap-1.5 bg-background pt-2">
            <Button
              type="button"
              className="w-full"
              onClick={() => (sleep ? setStep(2) : finish())}
            >
              {t(sleep ? "next" : "done")}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="min-h-11 w-35"
              onClick={() => {
                localStorage.setItem(FIRST_DAY_KEY, "1");
                updateSettings.mutate({ startDone: true }, { onError });
              }}
            >
              {t("skip")}
            </Button>
          </div>
          <CategorySheet
            state={adding ? { open: true } : { open: false }}
            onClose={() => setAdding(false)}
          />
        </>
      )}
    </main>
  );
};
