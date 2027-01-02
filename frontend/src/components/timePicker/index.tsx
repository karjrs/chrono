"use client";

import { useTimeText } from "@hooks/time/useTimeText";
import { cn } from "@utils/helpers/cn";
import { clampLength, lengthOf, moveStart } from "@utils/helpers/timeRange";
import { DAY } from "@utils/helpers/timeRange/consts";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { TimePickerDial } from "./dial";
import type { TimePickerProps } from "./types";
import { TimePickerWheel } from "./wheel";

const QUARTERS = [0, 15, 30, 45];

// A duration or a start and an end, on a dial and on wheels, by 15 minutes.
export const TimePicker = ({
  one = false,
  value,
  category,
  onChange,
  dayFrom,
  dayTo,
}: TimePickerProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("common.timePicker");
  const [held, setHeld] = useState(false);
  const hours = useState(() =>
    Array.from({ length: one ? 25 : 24 }, (_, i) => i),
  )[0];
  // An odd minute of the opened value stays on the list, so opening and
  // "Done" change nothing.
  const [minutes] = useState(() => {
    const list = (minute: number) =>
      [...new Set([...QUARTERS, minute % 60])].sort((a, b) => a - b);
    return { from: list(value.from), to: list(value.to) };
  });
  const len = lengthOf(value, one);
  const over = !one && value.from >= value.to;

  const turn = (end: "from" | "to", unit: "h" | "m", picked: number) => {
    const now = value[end];
    const minute =
      unit === "h"
        ? picked * 60 + (now % 60)
        : Math.floor(now / 60) * 60 + picked;
    if (one) onChange(clampLength(minute));
    else if (end === "from") onChange(moveStart(value, minute));
    else onChange({ from: value.from, to: minute });
  };

  const ends = one
    ? ([["to", t("length")]] as const)
    : ([
        ["from", t("start")],
        ["to", t("end")],
      ] as const);

  return (
    <div className="flex flex-col gap-3.5 pt-5">
      <TimePickerDial
        value={value}
        one={one}
        category={category}
        onChange={onChange}
        held={held}
        onHold={setHeld}
        total={formatMinutes(len)}
        note={
          len === DAY
            ? t("wholeDay")
            : !one && value.from > value.to && value.to > 0
              ? t("overMidnight")
              : ""
        }
      />
      <div
        className={cn(
          "grid gap-4",
          one
            ? "grid-cols-[minmax(0,--spacing(50))] justify-center"
            : "grid-cols-2",
        )}
      >
        {ends.map(([end, name]) => {
          // Kept in the row while hidden, so it fades out with its text.
          const day =
            end === "from" ? (dayFrom ?? "") : (dayTo ?? t("nextDay"));
          return (
            <fieldset key={end} aria-label={name} className="min-w-0">
              <div className="relative h-33 overflow-hidden font-display text-2xl leading-11 font-semibold tabular-nums">
                <span
                  aria-hidden
                  className="absolute inset-x-0 top-11 h-11 rounded-tile bg-card shadow-lift"
                />
                <div className="wheel-fade relative flex">
                  <TimePickerWheel
                    values={hours}
                    value={Math.floor(value[end] / 60)}
                    onChange={(picked) => turn(end, "h", picked)}
                    label={one ? t("hours") : t("hourOf", { end: name })}
                    page={6}
                    focus={end === ends[0][0]}
                  />
                  <span
                    aria-hidden
                    className="w-2 flex-none pt-10.5 text-center"
                  >
                    :
                  </span>
                  <TimePickerWheel
                    values={minutes[end]}
                    value={value[end] % 60}
                    onChange={(picked) => turn(end, "m", picked)}
                    label={one ? t("minutes") : t("minuteOf", { end: name })}
                    page={2}
                  />
                </div>
              </div>
              {!one && (
                <p
                  aria-hidden={!over}
                  className={cn(
                    "min-h-5 text-center text-sm leading-5 font-semibold text-muted-foreground transition-[opacity,translate] duration-250 motion-reduce:transition-none",
                    over ? "opacity-100" : "-translate-y-1.5 opacity-0",
                  )}
                >
                  {day}
                </p>
              )}
            </fieldset>
          );
        })}
      </div>
    </div>
  );
};
