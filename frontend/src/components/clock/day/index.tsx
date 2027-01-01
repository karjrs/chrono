import { usePlace } from "@hooks/place/usePlace";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { fromLocalDate, toLocalDate } from "@utils/helpers/localDate";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { Moon, Sun } from "lucide-react";
import { useTranslations } from "next-intl";
import { ClockBig } from "../big";
import type { ClockDayProps } from "./types";

export const ClockDay = ({
  date,
  now,
  categories,
  minutes,
  sub,
  label,
  ...touch
}: ClockDayProps) => {
  const t = useTranslations("today.clock");
  const { coords } = usePlace();
  const sun = getSunTimes(fromLocalDate(date), coords);
  const live = date === toLocalDate(now);
  const minuteOfDay = now.getHours() * 60 + now.getMinutes();
  const night = minuteOfDay < sun[0] || minuteOfDay >= sun[1];
  const total = minutes.reduce((sum, value) => sum + value, 0);
  const cap = 1440;

  return (
    <ClockBig
      categories={categories}
      minutes={minutes}
      cap={Math.max(cap, total)}
      total={total}
      sub={
        sub ??
        (total >= cap ? t("whole.day") : t("of", { cap: formatMinutes(cap) }))
      }
      full={total >= cap}
      label={
        label ??
        t(live ? (night ? "labelNight" : "labelDay") : "label", {
          total: formatMinutes(total),
          cap: formatMinutes(cap),
        })
      }
      icon={live && night ? Moon : Sun}
      sun={sun}
      now={live ? minuteOfDay : undefined}
      {...touch}
    />
  );
};
