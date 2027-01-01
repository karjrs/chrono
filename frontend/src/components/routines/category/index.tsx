"use client";

import { CategoryPicker } from "@components/category/picker";
import {
  BottomSheet,
  BottomSheetFooter,
} from "@components/common/ui/bottomSheet";
import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useSettings } from "@services/settings";
import { Pencil, Plus } from "lucide-react";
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
    <BottomSheet
      open={!!routine}
      onClose={close}
      heading={t(editing ? "edit" : "change")}
      sub={editing ? t("pickToEdit") : routine?.name}
      grab="all"
    >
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
      <BottomSheetFooter>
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
      </BottomSheetFooter>
    </BottomSheet>
  );
};
