import {
  RadioGroup,
  RadioGroupItem,
} from "@components/common/inputs/radioGroup";
import { Switch } from "@components/common/inputs/switch";
import { BottomSheet } from "@components/common/ui/bottomSheet";
import { useGaugeNumbers } from "@hooks/entries/useGaugeNumbers";
import { useSettings } from "@services/settings";
import type { NumberId } from "@services/settings/types";
import { useUpdateSettings } from "@services/settings/update";
import { pickSlot } from "@utils/helpers/gaugeNumbers";
import { ChevronDown } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { AccountSection } from "../../section";
import { NUMBER_IDS, PLACES } from "./consts";

// Which numbers stand under the overview clock, shown with today's values.
export const AccountLookNumbers = () => {
  const t = useTranslations("account.numbers");
  const tErrors = useTranslations("errors");
  const settings = useSettings();
  const updateSettings = useUpdateSettings();
  const today = useGaugeNumbers({ scope: "day", offset: 0 });
  const [at, setAt] = useState<number>();
  if (!settings.isSuccess) return null;
  const { numbers } = settings.data;
  const save = (next: typeof numbers) =>
    updateSettings.mutate(
      { numbers: next },
      { onError: () => toast.error(tErrors("unexpected")) },
    );

  return (
    <AccountSection title={t("title")}>
      <div className="flex min-h-14.5 items-center gap-3.5">
        <div className="flex-1">
          <p id="numbers-show" className="text-body leading-5 font-bold">
            {t("show")}
          </p>
          <p className="text-note leading-4.5 font-medium text-muted-foreground">
            {t("showSub")}
          </p>
        </div>
        <Switch
          aria-labelledby="numbers-show"
          checked={numbers.show}
          onCheckedChange={(show) => save({ ...numbers, show })}
        />
      </div>
      {numbers.show && (
        <div className="-mx-1 mt-1 mb-2.5 flex gap-2">
          {numbers.slots.map((id, i) => (
            <button
              // biome-ignore lint/suspicious/noArrayIndexKey: three fixed places
              key={i}
              type="button"
              aria-label={t("slotSay", {
                place: t(`places.${PLACES[i]}`),
                name: t(`names.${id}.name`),
              })}
              onClick={() => setAt(i)}
              className="min-h-15.5 min-w-0 flex-1 rounded-field bg-muted px-0.5 py-2.25 text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
            >
              <span className="block truncate font-display text-base leading-6 font-semibold">
                {today[id]?.[0] ?? "–"}
              </span>
              <span className="flex items-center justify-center gap-0.5 text-note leading-4.5 font-medium text-muted-foreground">
                <span className="min-w-0 truncate">
                  {today[id]?.[1] ?? t(`names.${id}.name`).toLowerCase()}
                </span>
                <ChevronDown aria-hidden className="size-3.5 shrink-0" />
              </span>
            </button>
          ))}
        </div>
      )}
      <BottomSheet
        open={at !== undefined}
        onClose={() => setAt(undefined)}
        heading={at === undefined ? "" : t(`places.${PLACES[at]}`)}
        grab="head"
      >
        {at !== undefined && (
          <RadioGroup
            aria-label={t(`places.${PLACES[at]}`)}
            value={numbers.slots[at]}
            onValueChange={(id) => {
              save({
                ...numbers,
                slots: pickSlot(numbers.slots, at, id as NumberId),
              });
              setAt(undefined);
            }}
            className="rounded-row bg-card px-4 py-1 shadow-lift"
          >
            {NUMBER_IDS.map((id) => (
              <RadioGroupItem
                key={id}
                value={id}
                className="h-auto min-h-14.5 rounded-none border-track py-2.25 text-left not-first:border-t"
              >
                <span className="min-w-0 flex-1">
                  <span className="block text-body leading-5 font-bold">
                    {t(`names.${id}.name`)}
                  </span>
                  <span className="block text-note leading-4.5 font-medium text-muted-foreground">
                    {t(`names.${id}.sub`)}
                  </span>
                </span>
                <span className="shrink-0 font-display text-body leading-5 font-semibold whitespace-nowrap text-muted-foreground">
                  {id === "plan" && today.plan?.[0] === t("readyValue")
                    ? today.plan[1]
                    : (today[id]?.[0] ?? (id === "none" ? "" : "–"))}
                </span>
              </RadioGroupItem>
            ))}
          </RadioGroup>
        )}
      </BottomSheet>
    </AccountSection>
  );
};
