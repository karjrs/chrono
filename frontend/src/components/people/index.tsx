"use client";

import { BottomNav } from "@components/bottomNav";
import { EntrySheet } from "@components/entrySheet";
import { CLOSED_SHEET } from "@components/entrySheet/consts";
import { Header } from "@components/header";
import { useNow } from "@hooks/time/useNow";
import { toLocalDate } from "@utils/helpers/localDate";
import { Users } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";

export const People = () => {
  const t = useTranslations("people");
  const tNav = useTranslations("common.nav");
  const today = toLocalDate(useNow());
  const [sheet, setSheet] = useState(CLOSED_SHEET);

  return (
    <>
      <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-3 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[calc(--spacing(27)+env(safe-area-inset-bottom))]">
        <Header title={tNav("people")} />
        <p className="text-center text-body leading-5.5 font-semibold text-muted-foreground">
          {t("soon")}
        </p>
        <div className="flex flex-col items-center gap-2.5 px-5 pt-16 text-center">
          <span className="mb-2 flex size-22 items-center justify-center rounded-full bg-muted">
            <Users aria-hidden size={38} />
          </span>
          <h2 className="font-display text-xl leading-6.5 font-semibold">
            {t("title")}
          </h2>
          <p className="text-body leading-5.75 font-medium text-muted-foreground">
            {t("text")}
          </p>
        </div>
      </main>

      <BottomNav onAdd={() => setSheet({ ...sheet, open: true })} />
      <EntrySheet state={sheet} onStateChange={setSheet} date={today} />
    </>
  );
};
