"use client";

import { FieldLabel } from "@components/common/forms/field";
import { NativeSelect } from "@components/common/inputs/nativeSelect";
import {
  AlertDialog,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogTitle,
} from "@components/common/ui/alertDialog";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useErrorMessage } from "@hooks/errors/useErrorMessage";
import { useCategoryCount } from "@services/categories/count";
import { useDeleteCategory } from "@services/categories/delete";
import { useSettings } from "@services/settings";
import { useUpdateSettings } from "@services/settings/update";
import { EyeOff } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import type { CategorySheetDeleteProps } from "./types";

export const CategorySheetDelete = ({
  category,
  onCancel,
  onDone,
}: CategorySheetDeleteProps) => {
  const t = useTranslations("category.remove");
  const errorMessage = useErrorMessage();
  const info = useCategoryInfo();
  const settings = useSettings().data;
  const updateSettings = useUpdateSettings();
  const deleteCategory = useDeleteCategory();
  const count = useCategoryCount(category).data?.entries;
  const others = (settings?.order ?? info.ids).filter(
    (other) => other !== category,
  );
  const [picked, setPicked] = useState<string>();
  const to = picked && others.includes(picked) ? picked : others[0];
  const name = category ? info.name(category) : "";
  const onError = () => toast.error(errorMessage("unexpected"));

  const hide = () => {
    if (!category || !settings) return;
    updateSettings.mutate(
      { hidden: [...settings.hidden, category] },
      { onError },
    );
    toast.success(t("hidden", { name }));
    onDone();
  };
  const remove = (move?: string) => {
    if (!category) return;
    deleteCategory.mutate(
      { id: category, move },
      {
        onError,
        onSuccess: () => toast.success(t("deleted", { name })),
      },
    );
    onDone();
  };

  return (
    <AlertDialog open={!!category} onOpenChange={(open) => !open && onCancel()}>
      <AlertDialogContent className="flex flex-col gap-3">
        <AlertDialogTitle>{t("title", { name })}</AlertDialogTitle>
        <AlertDialogDescription className="mt-0 mb-1.5">
          {count !== undefined && t("text", { count })}
        </AlertDialogDescription>
        {!!count && (
          <>
            <Button type="button" onClick={hide}>
              <EyeOff aria-hidden />
              {t("hide")}
            </Button>
            <div className="mt-1.5 flex flex-col gap-2.5">
              <div className="flex flex-col gap-2 text-left">
                <FieldLabel htmlFor="category-move">{t("moveTo")}</FieldLabel>
                <NativeSelect
                  id="category-move"
                  value={to}
                  onChange={(event) => setPicked(event.target.value)}
                >
                  {others.map((other) => (
                    <option key={other} value={other}>
                      {info.name(other)}
                    </option>
                  ))}
                </NativeSelect>
              </div>
              <Button
                type="button"
                variant="secondary"
                onClick={() => remove(to)}
              >
                {t("move")}
              </Button>
            </div>
          </>
        )}
        <Button
          type="button"
          variant="destructive"
          disabled={count === undefined}
          onClick={() => remove()}
        >
          {t(count ? "dropAll" : "drop")}
        </Button>
        <Button type="button" variant="ghost" onClick={onCancel}>
          {t("cancel")}
        </Button>
      </AlertDialogContent>
    </AlertDialog>
  );
};
