"use client";

import { useTranslations } from "next-intl";
import { AccountBack } from "../back";
import { AccountSection } from "../section";

export const AccountInstall = () => {
  const t = useTranslations("account");
  const systems = ["iphone", "android"] as const;

  return (
    <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/account" title={t("rows.install")} />
      <p className="text-center text-body leading-5.75 font-medium text-muted-foreground">
        {t("install.sub")}
      </p>

      {systems.map((system) => {
        const steps: string[] = t.raw(`install.${system}Steps`);
        return (
          <AccountSection key={system} title={t(`install.${system}`)}>
            <ol>
              {steps.map((step, i) => (
                <li
                  key={step}
                  className="flex min-h-11 items-center gap-3.5 py-1.5 text-body leading-5.5 font-medium"
                >
                  <span
                    aria-hidden
                    className="size-7 shrink-0 rounded-full bg-muted text-center font-display text-body leading-7 font-semibold"
                  >
                    {i + 1}
                  </span>
                  {step}
                </li>
              ))}
            </ol>
          </AccountSection>
        );
      })}
    </main>
  );
};
