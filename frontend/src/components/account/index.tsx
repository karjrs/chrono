"use client";

import { Label } from "@components/common/forms/label";
import { NativeSelect } from "@components/common/inputs/nativeSelect";
import {
  RadioGroup,
  RadioGroupItem,
} from "@components/common/inputs/radioGroup";
import { Link, usePathname, useRouter } from "@i18n/navigation";
import type { Entry } from "@services/entries/types";
import { useSettings } from "@services/settings";
import { useUpdateSettings } from "@services/settings/update";
import { api } from "@utils/helpers/api";
import { toLocalDate } from "@utils/helpers/localDate";
import { toCsv } from "@utils/helpers/toCsv";
import { CalendarDays, ChevronRight, Download } from "lucide-react";
import { useLocale, useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { toast } from "sonner";
import { AccountBack } from "./back";
import { EXPORT_FROM, LANGUAGES, THEMES, WEEK_STARTS } from "./consts";
import { AccountSection } from "./section";

const rowClass =
  "flex min-h-[52px] w-full items-center gap-3.5 text-left text-[15px] leading-5 font-bold text-foreground outline-none focus-visible:ring-3 focus-visible:ring-ring/50 rounded-field";

// design/Main.dc.html, Konto panel. Stage 1 has no login, reminder, privacy or help.
export const Account = () => {
  const t = useTranslations("account");
  const tCategories = useTranslations("common.categories");
  const tErrors = useTranslations("errors");
  const locale = useLocale();
  const pathname = usePathname();
  const router = useRouter();
  const { theme, setTheme } = useTheme();
  const settings = useSettings();
  const updateSettings = useUpdateSettings();

  const exportCsv = async () => {
    try {
      const today = toLocalDate(new Date());
      const entries = await api<Entry[]>(
        `/entries?${new URLSearchParams({ from: EXPORT_FROM, to: today })}`,
      );
      const csv = toCsv([
        [
          t("csv.date"),
          t("csv.category"),
          t("csv.name"),
          t("csv.minutes"),
          t("csv.note"),
        ],
        ...entries.map((e) => [
          e.date,
          tCategories(e.category),
          e.name,
          e.minutes,
          e.note,
        ]),
      ]);
      const link = document.createElement("a");
      link.href = URL.createObjectURL(
        new Blob([csv], { type: "text/csv;charset=utf-8" }),
      );
      link.download = `chrono-${today}.csv`;
      link.click();
      URL.revokeObjectURL(link.href);
    } catch {
      toast.error(tErrors("unexpected"));
    }
  };

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/" title={t("heading")} />

      <AccountSection title={t("theme.title")}>
        <RadioGroup
          aria-label={t("theme.title")}
          value={theme}
          onValueChange={setTheme}
        >
          {THEMES.map((value) => (
            <RadioGroupItem key={value} value={value}>
              {t(`theme.${value}`)}
            </RadioGroupItem>
          ))}
        </RadioGroup>
      </AccountSection>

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

      <AccountSection title={t("plan")}>
        <Link href="/account/days" className={rowClass}>
          <CalendarDays aria-hidden size={20} />
          <span className="flex-1">{t("daysLink")}</span>
          <ChevronRight
            aria-hidden
            size={18}
            className="text-muted-foreground"
          />
        </Link>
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

      <AccountSection title={t("data")}>
        <button type="button" onClick={exportCsv} className={rowClass}>
          <Download aria-hidden size={20} />
          <span className="flex-1">{t("export")}</span>
        </button>
      </AccountSection>
    </main>
  );
};
