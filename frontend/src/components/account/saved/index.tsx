"use client";

import { CategoryMark } from "@components/category/mark";
import { Alert } from "@components/common/ui/alert";
import { Button } from "@components/common/ui/button";
import { useAddSaved } from "@hooks/entries/useAddSaved";
import { useSaved } from "@services/saved";
import { useDeleteSaved } from "@services/saved/delete";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { toLocalDate } from "@utils/helpers/localDate";
import { Plus, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { AccountBack } from "../back";

export const AccountSaved = () => {
  const t = useTranslations("account");
  const tErrors = useTranslations("errors");
  const saved = useSaved();
  const deleteSaved = useDeleteSaved();
  const addSaved = useAddSaved();

  return (
    <main className="mx-auto flex w-full max-w-120 flex-1 flex-col gap-4 px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(2.25rem,env(safe-area-inset-bottom))]">
      <AccountBack href="/account" title={t("rows.saved")} />
      <p className="text-center text-body leading-5.75 font-medium text-muted-foreground">
        {t("saved.sub")}
      </p>
      {saved.isError && (
        <p role="alert" className="text-center text-destructive">
          {tErrors("unexpected")}
        </p>
      )}
      {saved.isSuccess && saved.data.length > 0 && (
        <ul className="flex flex-col gap-2.5">
          {saved.data.map((item) => (
            <li
              key={item.id}
              className="flex h-17 items-center gap-1 rounded-row bg-card pr-2 pl-3 shadow-lift"
            >
              <CategoryMark category={item.category} />
              <div className="min-w-0 flex-1 pl-2.5">
                <p className="truncate text-body leading-5 font-bold">
                  {item.name}
                </p>
                <p className="text-note leading-4.5 font-medium text-muted-foreground">
                  {formatMinutes(item.minutes)}
                </p>
              </div>
              <Button
                type="button"
                variant="ghost"
                size="icon"
                aria-label={t("saved.drop", { name: item.name })}
                onClick={() => {
                  deleteSaved.mutate(item.id, {
                    onError: () => toast.error(tErrors("unexpected")),
                  });
                  toast.success(t("saved.dropped", { name: item.name }));
                }}
              >
                <Trash2 aria-hidden />
              </Button>
              <Button
                type="button"
                variant="soft"
                size="icon"
                aria-label={t("saved.add", { name: item.name })}
                onClick={() => {
                  addSaved([item], toLocalDate(new Date()));
                  toast.success(t("saved.added", { name: item.name }));
                }}
              >
                <Plus aria-hidden />
              </Button>
            </li>
          ))}
        </ul>
      )}
      <Alert kind="info">{t("saved.how")}</Alert>
    </main>
  );
};
