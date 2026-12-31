"use client";

import { CategoryMark } from "@components/category/mark";
import { Stepper } from "@components/common/inputs/stepper";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import type { Category } from "@services/entries/types";
import { useSettings } from "@services/settings";
import type { SettingsChanges } from "@services/settings/types";
import { useUpdateSettings } from "@services/settings/update";
import { cn } from "@utils/helpers/cn";
import { Eye, EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { AccountBack } from "../back";

export const AccountCategories = () => {
  const t = useTranslations("account");
  const { name: categoryName } = useCategoryInfo();
  const tErrors = useTranslations("errors");
  const settings = useSettings();
  const updateSettings = useUpdateSettings();
  const save = (changes: SettingsChanges) =>
    updateSettings.mutate(changes, {
      onError: () => toast.error(tErrors("unexpected")),
    });

  return (
    <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/account" title={t("rows.categories")} />
      <p className="text-center text-body leading-5.75 font-medium text-muted-foreground">
        {t("categories.sub")}
      </p>
      {settings.isError && (
        <p role="alert" className="text-center text-destructive">
          {tErrors("unexpected")}
        </p>
      )}
      {settings.isSuccess && (
        <ul className="flex flex-col gap-2.5">
          {settings.data.order.map((category) => {
            const { hidden } = settings.data;
            const name = categoryName(category);
            const days = settings.data.daysPerWeek[category];
            const isHidden = hidden.includes(category);
            const lastVisible =
              !isHidden && hidden.length === settings.data.order.length - 1;
            const flip = (): Category[] =>
              isHidden
                ? hidden.filter((other) => other !== category)
                : [...hidden, category];
            return (
              <li
                key={category}
                className="flex flex-col justify-between gap-1 rounded-row bg-card py-2 pr-2 pl-3 shadow-lift"
              >
                <div className="flex items-center gap-3">
                  <CategoryMark
                    category={category}
                    className={cn(isHidden && "opacity-45")}
                  />
                  <span
                    className={cn(
                      "flex-1 text-body font-bold",
                      isHidden && "opacity-45",
                    )}
                  >
                    {name}
                  </span>
                  <Button
                    type="button"
                    variant="ghost"
                    aria-pressed={isHidden}
                    aria-label={t(
                      isHidden
                        ? "categories.showLabel"
                        : "categories.hideLabel",
                      { name },
                    )}
                    disabled={lastVisible}
                    onClick={() => save({ hidden: flip() })}
                    className="min-h-11 px-2.5 text-sm [&_svg:not([class*='size-'])]:size-4.5"
                  >
                    {isHidden ? <Eye aria-hidden /> : <EyeOff aria-hidden />}
                    {t(isHidden ? "categories.show" : "categories.hide")}
                  </Button>
                </div>
                <div className="flex items-center justify-between pl-1">
                  <span className="pr-2 text-note leading-4 font-medium text-muted-foreground">
                    {t("categories.days")}
                  </span>
                  <Stepper
                    value={t("categories.value", { count: days })}
                    lessLabel={t("categories.less", { name })}
                    moreLabel={t("categories.more", { name })}
                    lessDisabled={days <= 1}
                    moreDisabled={days >= 7}
                    onLess={() =>
                      save({ daysPerWeek: { [category]: days - 1 } })
                    }
                    onMore={() =>
                      save({ daysPerWeek: { [category]: days + 1 } })
                    }
                  />
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
};
