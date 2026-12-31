"use client";

import { Alert, AlertAction } from "@components/common/ui/alert";
import { useNewVersion } from "@hooks/app/useNewVersion";
import { useSaved } from "@services/saved";
import {
  CircleHelp,
  Contrast,
  LayoutGrid,
  Save,
  Smartphone,
  Star,
} from "lucide-react";
import { useTranslations } from "next-intl";
import { useTheme } from "next-themes";
import { AccountBack } from "./back";
import { THEMES } from "./consts";
import { AccountRow } from "./row";
import { AccountSection } from "./section";

export const Account = () => {
  const t = useTranslations("account");
  const { theme } = useTheme();
  const saved = useSaved();
  const themeName = THEMES.find((value) => value === theme);
  const newVersion = useNewVersion();

  return (
    <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/" title={t("heading")} />

      {newVersion && (
        <Alert kind="ok" role="status">
          {t("update.text")}
          <AlertAction onClick={() => window.location.reload()}>
            {t("update.refresh")}
          </AlertAction>
        </Alert>
      )}

      <AccountSection title={t("app")}>
        <AccountRow
          href="/account/categories"
          Icon={LayoutGrid}
          label={t("rows.categories")}
        />
        <AccountRow
          href="/account/saved"
          Icon={Star}
          label={t("rows.saved")}
          value={saved.data && String(saved.data.length)}
        />
        <AccountRow
          href="/account/look"
          Icon={Contrast}
          label={t("rows.look")}
          value={themeName && t(`theme.${themeName}`)}
        />
      </AccountSection>

      <AccountSection title={t("dataHelp")}>
        <AccountRow href="/account/data" Icon={Save} label={t("rows.data")} />
        <AccountRow
          href="/account/help"
          Icon={CircleHelp}
          label={t("rows.help")}
        />
        <AccountRow
          href="/account/install"
          Icon={Smartphone}
          label={t("rows.install")}
        />
      </AccountSection>
    </main>
  );
};
