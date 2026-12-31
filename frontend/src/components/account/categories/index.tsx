"use client";

import { CategoryMark } from "@components/category/mark";
import { Stepper } from "@components/common/inputs/stepper";
import { useSettings } from "@services/settings";
import { useUpdateSettings } from "@services/settings/update";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { AccountBack } from "../back";

// design/Main.dc.html, Dni w tygodniu panel: how many days a week each
// category is planned, the base of the week, month and year plans.
export const AccountDays = () => {
  const t = useTranslations("account.days");
  const tCategories = useTranslations("common.categories");
  const tErrors = useTranslations("errors");
  const settings = useSettings();
  const updateSettings = useUpdateSettings();

  return (
    <main className="mx-auto flex w-full max-w-[480px] flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/account" title={t("heading")} />
      <p className="text-center text-sm leading-5 font-medium text-muted-foreground">
        {t("sub")}
      </p>
      {settings.isError && (
        <p role="alert" className="text-center text-destructive">
          {tErrors("unexpected")}
        </p>
      )}
      {settings.isSuccess && (
        <ul className="flex flex-col gap-2.5">
          {settings.data.order.map((category) => {
            const name = tCategories(category);
            const days = settings.data.daysPerWeek[category];
            const save = (next: number) =>
              updateSettings.mutate(
                { daysPerWeek: { [category]: next } },
                { onError: () => toast.error(tErrors("unexpected")) },
              );
            return (
              <li
                key={category}
                className="flex h-[68px] items-center gap-[9px] rounded-row bg-card px-3 shadow-lift"
              >
                <CategoryMark category={category} />
                <span className="flex-1 text-[15px] font-bold">{name}</span>
                <Stepper
                  value={t("value", { count: days })}
                  lessLabel={t("less", { name })}
                  moreLabel={t("more", { name })}
                  lessDisabled={days <= 1}
                  moreDisabled={days >= 7}
                  onLess={() => save(days - 1)}
                  onMore={() => save(days + 1)}
                />
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
};
