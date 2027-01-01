"use client";

import { CategoryPicker } from "@components/category/picker";
import { Button } from "@components/common/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@components/common/ui/sheet";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useSettings } from "@services/settings";
import { Pencil, Plus, X } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import type { RoutinesCategoryProps } from "./types";

export const RoutinesCategory = ({
  routine,
  onClose,
  onPick,
  onEdit,
  onNew,
}: RoutinesCategoryProps) => {
  const t = useTranslations("routines.category");
  const { ids } = useCategoryInfo();
  const hidden = useSettings().data?.hidden ?? [];
  const [editing, setEditing] = useState(false);
  const current = routine?.category ?? "";
  const categories = ids.filter((id) => !hidden.includes(id) || id === current);
  const close = () => {
    setEditing(false);
    onClose();
  };

  return (
    <Sheet open={!!routine} onOpenChange={(open) => !open && close()}>
      <SheetContent>
        <div className="flex items-center justify-between">
          <div>
            <SheetTitle>{t(editing ? "edit" : "change")}</SheetTitle>
            <p className="text-sm leading-5 font-medium text-muted-foreground">
              {editing ? t("pickToEdit") : routine?.name}
            </p>
          </div>
          <Button
            type="button"
            variant="soft"
            size="icon"
            aria-label={t("close")}
            onClick={close}
          >
            <X aria-hidden />
          </Button>
        </div>
        <CategoryPicker
          aria-label={t(editing ? "edit" : "change")}
          categories={categories}
          value={editing ? "" : current}
          onValueChange={(category) => {
            if (!editing) return onPick(category);
            setEditing(false);
            onEdit(category);
          }}
        />
        {editing ? (
          <Button
            type="button"
            variant="secondary"
            onClick={() => setEditing(false)}
          >
            {t("back")}
          </Button>
        ) : (
          <div className="grid grid-cols-2 gap-2.5">
            <Button
              type="button"
              variant="secondary"
              onClick={() => setEditing(true)}
            >
              <Pencil aria-hidden />
              {t("editButton")}
            </Button>
            <Button type="button" variant="secondary" onClick={onNew}>
              <Plus aria-hidden />
              {t("new")}
            </Button>
          </div>
        )}
      </SheetContent>
    </Sheet>
  );
};
