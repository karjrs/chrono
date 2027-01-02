"use client";

import { Label } from "@components/common/forms/label";
import { NativeSelect } from "@components/common/inputs/nativeSelect";
import {
  RadioGroup,
  RadioGroupItem,
} from "@components/common/inputs/radioGroup";
import { Segmented, SegmentedItem } from "@components/common/inputs/segmented";
import { Switch } from "@components/common/inputs/switch";
import { Alert } from "@components/common/ui/alert";
import { usePlace } from "@hooks/place/usePlace";
import { usePathname, useRouter } from "@i18n/navigation";
import { useSettings } from "@services/settings";
import { useUpdateSettings } from "@services/settings/update";
import { getSunTimes } from "@utils/helpers/sunTimes";
import { CITIES } from "@utils/helpers/sunTimes/consts";
import { CircleHelp } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { useState } from "react";
import { toast } from "sonner";
import { AccountBack } from "../back";
import {
  BACKGROUND_PARTS,
  LANGUAGES,
  THEMES,
  TIME_FORMATS,
  WEEK_STARTS,
} from "../consts";
import { AccountSection } from "../section";
import { AccountLookNumbers } from "./numbers";

export const AccountLook = () => {
  const t = useTranslations("account");
  const tErrors = useTranslations("errors");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const settings = useSettings();
  const updateSettings = useUpdateSettings();
  const { place, coords, setCity, setDevice } = usePlace();
  const [refused, setRefused] = useState(false);
  const [tip, setTip] = useState(false);
  const today = new Date();
  const clock = (minutes: number) =>
    new Date(
      today.getFullYear(),
      today.getMonth(),
      today.getDate(),
      0,
      Math.round(minutes),
    ).toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
  const [rise, set] = getSunTimes(today, coords);

  return (
    <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/account" title={t("rows.look")} />

      <AccountSection title={t("theme.title")}>
        <RadioGroup
          aria-label={t("theme.title")}
          value={theme}
          onValueChange={setTheme}
        >
          {THEMES.map((value) =>
            value === "dynamic" ? (
              <div key={value} className="relative flex items-center">
                <RadioGroupItem value={value}>
                  {t(`theme.${value}`)}
                </RadioGroupItem>
                <button
                  type="button"
                  aria-label={t("theme.tipLabel", {
                    name: t(`theme.${value}`),
                  })}
                  aria-expanded={tip}
                  onClick={() => setTip(!tip)}
                  onBlur={() => setTip(false)}
                  onKeyDown={(e) => e.key === "Escape" && setTip(false)}
                  className="relative flex size-11 shrink-0 items-center justify-center rounded-full text-muted-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50"
                >
                  <CircleHelp aria-hidden className="size-5" />
                  {tip && (
                    <span
                      aria-hidden
                      className="absolute top-10.75 left-4 z-5 size-3 rotate-45 bg-toast"
                    />
                  )}
                </button>
                {tip && (
                  <div
                    role="tooltip"
                    className="absolute inset-x-0 top-12 z-4 rounded-2xl bg-toast px-4 py-3 text-sm leading-5.25 font-medium text-pretty text-toast-foreground shadow-card"
                  >
                    {t("theme.dynamicTip", {
                      rise: clock(rise),
                      set: clock(set),
                    })}
                  </div>
                )}
              </div>
            ) : (
              <RadioGroupItem key={value} value={value}>
                {t(`theme.${value}`)}
              </RadioGroupItem>
            ),
          )}
        </RadioGroup>
      </AccountSection>

      {settings.isSuccess && (
        <section>
          <h2
            id="time-format"
            className="mb-2 text-sm leading-5 font-semibold text-muted-foreground"
          >
            {t("timeFormat.title")}
          </h2>
          <Segmented
            aria-labelledby="time-format"
            value={settings.data.timeFormat}
            onValueChange={(value) =>
              updateSettings.mutate(
                { timeFormat: value as (typeof TIME_FORMATS)[number] },
                { onError: () => toast.error(tErrors("unexpected")) },
              )
            }
          >
            {TIME_FORMATS.map((value) => (
              <SegmentedItem key={value} value={value}>
                {t(`timeFormat.${value}`)}
              </SegmentedItem>
            ))}
          </Segmented>
        </section>
      )}

      <AccountLookNumbers />

      {settings.isSuccess && (
        <AccountSection title={t("background.title")}>
          {BACKGROUND_PARTS.map((part) => (
            <div key={part} className="flex min-h-14.5 items-center gap-3.5">
              <div className="flex-1">
                <p
                  id={`background-${part}`}
                  className="text-body leading-5 font-bold"
                >
                  {t(`background.${part}.label`)}
                </p>
                <p className="text-note leading-4.5 font-medium text-muted-foreground">
                  {t(`background.${part}.sub`)}
                </p>
              </div>
              <Switch
                aria-labelledby={`background-${part}`}
                checked={settings.data.background[part]}
                onCheckedChange={(on) =>
                  updateSettings.mutate(
                    {
                      background: { ...settings.data.background, [part]: on },
                    },
                    { onError: () => toast.error(tErrors("unexpected")) },
                  )
                }
              />
            </div>
          ))}
        </AccountSection>
      )}

      <AccountSection title={t("language")}>
        <RadioGroup
          aria-label={t("language")}
          value={locale}
          onValueChange={(next) => router.replace(pathname, { locale: next })}
        >
          {Object.entries(LANGUAGES).map(([value, name]) => (
            <RadioGroupItem key={value} value={value} lang={value}>
              {name}
            </RadioGroupItem>
          ))}
        </RadioGroup>
      </AccountSection>

      {settings.isSuccess && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="weekStart">{t("weekStart.label")}</Label>
          <NativeSelect
            id="weekStart"
            value={settings.data.weekStart}
            onChange={(event) =>
              updateSettings.mutate(
                { weekStart: event.target.value === "0" ? 0 : 1 },
                { onError: () => toast.error(tErrors("unexpected")) },
              )
            }
          >
            {WEEK_STARTS.map((day) => (
              <option key={day} value={day}>
                {t(`weekStart.${day}`)}
              </option>
            ))}
          </NativeSelect>
        </div>
      )}
      {settings.isSuccess && (
        <div className="flex min-h-14.5 items-center gap-3.5">
          <div className="flex-1">
            <p id="calendar-rings" className="text-body leading-5 font-bold">
              {t("calendarRings.label")}
            </p>
            <p className="text-note leading-4.5 font-medium text-muted-foreground">
              {t("calendarRings.sub")}
            </p>
          </div>
          <Switch
            aria-labelledby="calendar-rings"
            checked={settings.data.calendarRings === "categories"}
            onCheckedChange={(on) =>
              updateSettings.mutate(
                { calendarRings: on ? "categories" : "single" },
                { onError: () => toast.error(tErrors("unexpected")) },
              )
            }
          />
        </div>
      )}

      <AccountSection title={t("sun.title")}>
        <div className="flex min-h-14.5 items-center gap-3.5">
          <div className="flex-1">
            <p id="place-device" className="text-body leading-5 font-bold">
              {t("sun.device")}
            </p>
            <p className="text-note leading-4.5 font-medium text-muted-foreground">
              {t("sun.deviceSub")}
            </p>
          </div>
          <Switch
            aria-labelledby="place-device"
            checked={place.mode === "device"}
            onCheckedChange={async (on) => setRefused(!(await setDevice(on)))}
          />
        </div>
      </AccountSection>
      {refused && (
        <Alert kind="problem" role="alert">
          {t("sun.refused")}
        </Alert>
      )}
      {place.mode === "city" && (
        <div className="flex flex-col gap-2">
          <Label htmlFor="city">{t("sun.city")}</Label>
          <NativeSelect
            id="city"
            value={place.city}
            onChange={(event) => {
              setRefused(false);
              setCity(event.target.value);
            }}
          >
            {CITIES.map(({ name }) => (
              <option key={name} value={name}>
                {name}
              </option>
            ))}
          </NativeSelect>
        </div>
      )}

      <p className="text-center text-body leading-5.75 font-medium text-muted-foreground">
        {t("sun.today", { rise: clock(rise), set: clock(set) })}
      </p>
    </main>
  );
};
