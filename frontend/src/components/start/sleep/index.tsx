"use client";

import { Switch } from "@components/common/inputs/switch";
import {
  BottomSheet,
  BottomSheetFooter,
} from "@components/common/ui/bottomSheet";
import { Button } from "@components/common/ui/button";
import { TimePicker } from "@components/timePicker";
import { TimePickerField } from "@components/timePicker/field";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useTimeText } from "@hooks/time/useTimeText";
import { pickVars } from "@utils/helpers/categoryVars";
import { aloud } from "@utils/helpers/formatMinutes";
import { spanMinutes, toClock } from "@utils/helpers/span";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { StartSleepProps } from "./types";

export const StartSleep = ({ today, onDone }: StartSleepProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("start.sleep");
  const tStart = useTranslations("start");
  const tTime = useTranslations("common.timePicker");
  const Icon = useCategoryInfo().icon("sleep");
  const [night, setNight] = useState({ from: 23 * 60, to: 7 * 60 });
  // The hours being picked, kept only on "Done".
  const [pending, setPending] = useState<typeof night>();
  const [auto, setAuto] = useState(true);
  const total = formatMinutes(spanMinutes(today, night.from, night.to));

  return (
    <>
      <div className="flex justify-center py-2">
        <span
          style={{ color: "var(--cat-sleep)" }}
          className="flex size-22 items-center justify-center rounded-full bg-muted"
        >
          <Icon aria-hidden size={40} />
        </span>
      </div>
      <TimePickerField
        label={tTime("hoursLabel")}
        text={`${toClock(night.from)}–${toClock(night.to)}`}
        aside={total}
        aria-label={aloud(
          tTime("hoursSay", {
            from: toClock(night.from),
            to: toClock(night.to),
            total,
          }),
        )}
        onOpen={() => setPending(night)}
      />
      <BottomSheet
        open={!!pending}
        onClose={() => setPending(undefined)}
        heading={tTime("hoursTitle")}
      >
        {pending && (
          <TimePicker value={pending} category="sleep" onChange={setPending} />
        )}
        <BottomSheetFooter>
          <Button
            type="button"
            className="w-full"
            onClick={() => {
              if (pending) setNight(pending);
              setPending(undefined);
            }}
          >
            {tTime("done")}
          </Button>
        </BottomSheetFooter>
      </BottomSheet>
      <div className="flex min-h-14.5 items-center gap-3.5 rounded-row bg-card px-4 py-1.5 shadow-lift">
        <div className="flex-1">
          <p id="sleep-auto" className="text-body leading-5 font-bold">
            {t("auto")}
          </p>
          <p className="text-note leading-4.5 font-medium text-muted-foreground">
            {t("autoSub")}
          </p>
        </div>
        <Switch
          aria-labelledby="sleep-auto"
          style={pickVars("sleep")}
          checked={auto}
          onCheckedChange={setAuto}
        />
      </div>
      <div className="sticky bottom-0 mt-auto flex flex-col items-center gap-1.5 bg-background pt-2">
        <Button
          type="button"
          className="w-full"
          onClick={() => onDone({ ...night, auto })}
        >
          {tStart("done")}
        </Button>
        <Button
          type="button"
          variant="ghost"
          className="min-h-11"
          onClick={() => onDone()}
        >
          {t("skip")}
        </Button>
      </div>
    </>
  );
};
