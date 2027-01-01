"use client";

import { Button } from "@components/common/ui/button";
import { Sheet, SheetContent, SheetTitle } from "@components/common/ui/sheet";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import type { Category } from "@services/entries/types";
import { useSettings } from "@services/settings";
import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { useState } from "react";
import { toast } from "sonner";
import { CategorySheetDelete } from "./delete";
import { CategorySheetForm } from "./form";
import type { CategorySheetProps } from "./types";

export const CategorySheet = ({
  state,
  onClose,
  onAdded,
}: CategorySheetProps) => {
  const t = useTranslations("category");
  const tPlan = useTranslations("plan");
  const ids = useCategoryInfo().ids;
  const settings = useSettings().data;
  const [deleting, setDeleting] = useState<Category>();
  const category = state.open ? state.category : undefined;

  const askDelete = () => {
    const hidden = settings?.hidden ?? [];
    const visible = ids.filter((id) => !hidden.includes(id));
    if (
      !category ||
      ids.length < 2 ||
      (visible.length < 2 && !hidden.includes(category))
    ) {
      toast.info(tPlan("oneCategory"));
      return;
    }
    setDeleting(category);
  };

  return (
    <>
      <Sheet open={state.open} onOpenChange={(open) => !open && onClose()}>
        <SheetContent className="h-dvh max-h-dvh gap-4.5 rounded-none pt-[max(0.5rem,env(safe-area-inset-top))]">
          <div className="-mx-2 grid h-12 shrink-0 grid-cols-[--spacing(11)_minmax(0,1fr)_--spacing(11)] items-center">
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label={t("back")}
              onClick={onClose}
            >
              <ChevronLeft aria-hidden />
            </Button>
            <SheetTitle className="text-center text-xl leading-7">
              {t(category ? "edit" : "new")}
            </SheetTitle>
          </div>
          <CategorySheetForm
            category={category}
            onDelete={askDelete}
            onDone={(id, name, added) => {
              onClose();
              if (added && onAdded) return onAdded(id, name);
              toast.success(t(added ? "added" : "saved", { name }));
            }}
          />
        </SheetContent>
      </Sheet>
      <CategorySheetDelete
        category={deleting}
        onCancel={() => setDeleting(undefined)}
        onDone={() => {
          setDeleting(undefined);
          onClose();
        }}
      />
    </>
  );
};
