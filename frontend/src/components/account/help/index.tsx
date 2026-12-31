"use client";

import { Smartphone } from "lucide-react";
import { useTranslations } from "next-intl";
import { version } from "../../../../package.json";
import { AccountBack } from "../back";
import { AccountRow } from "../row";
import { AccountSection } from "../section";
import { AccountHelpQuestion } from "./question";

export const AccountHelp = () => {
  const t = useTranslations("account");
  const questions: { ask: string; answer: string }[] = t.raw("help.questions");

  return (
    <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/account" title={t("rows.help")} />

      <AccountSection title={t("help.faq")}>
        {questions.map(({ ask, answer }, i) => (
          <AccountHelpQuestion
            key={ask}
            ask={ask}
            answer={answer}
            open={i === 0}
          />
        ))}
      </AccountSection>

      <div className="rounded-row bg-card px-4 py-1.5 shadow-lift">
        <AccountRow
          href="/account/install"
          Icon={Smartphone}
          label={t("rows.install")}
        />
      </div>

      <p className="text-center text-note leading-4.5 font-medium text-muted-foreground">
        {t("help.version", { version })}
      </p>
    </main>
  );
};
