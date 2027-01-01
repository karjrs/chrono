"use client";

import { Field, FieldError, FieldLabel } from "@components/common/forms/field";
import { Input } from "@components/common/inputs/input";
import { Switch } from "@components/common/inputs/switch";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromTimeInput, spanMinutes } from "@utils/helpers/span";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { StartSleepProps } from "./types";

export const StartSleep = ({ today, onDone }: StartSleepProps) => {
  const t = useTranslations("start.sleep");
  const tStart = useTranslations("start");
  const errorMessage = useErrorMessage();
  const Icon = useCategoryInfo().icon("sleep");
  const [times, setTimes] = useState({ from: "23:00", to: "07:00" });
  const [auto, setAuto] = useState(true);
  const [error, setError] = useState<string>();
  const valid = /^\d{2}:\d{2}$/;
  const from = fromTimeInput(times.from);
  const to = fromTimeInput(times.to);
  const filled = valid.test(times.from) && valid.test(times.to);

  const done = () => {
    if (!filled) return setError("spanRequired");
    if (from === to) return setError("spanInvalid");
    onDone({ from, to, auto });
  };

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
      <div className="flex flex-col gap-2">
        <div className="grid grid-cols-2 gap-2.5">
          {(["from", "to"] as const).map((end) => (
            <Field key={end} data-invalid={!!error}>
              <FieldLabel htmlFor={`sleep-${end}`}>{t(end)}</FieldLabel>
              <Input
                id={`sleep-${end}`}
                type="time"
                value={times[end]}
                aria-invalid={!!error}
                onChange={(event) => {
                  setError(undefined);
                  setTimes({ ...times, [end]: event.target.value });
                }}
              />
            </Field>
          ))}
        </div>
        {error ? (
          <FieldError>{errorMessage(error)}</FieldError>
        ) : (
          filled &&
          from !== to && (
            <p className="text-center text-sm leading-5 font-semibold text-muted-foreground">
              {t("total", {
                total: formatMinutes(spanMinutes(today, from, to)),
              })}
            </p>
          )
        )}
      </div>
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
          checked={auto}
          onCheckedChange={setAuto}
        />
      </div>
      <div className="sticky bottom-0 mt-auto flex flex-col items-center gap-1.5 bg-background pt-2">
        <Button type="button" className="w-full" onClick={done}>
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
