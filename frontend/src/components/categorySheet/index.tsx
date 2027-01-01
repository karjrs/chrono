"use client";

import { Button } from "@components/common/ui/button";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import type { Category } from "@services/entries/types";
import { useSettings } from "@services/settings";
import { ChevronLeft } from "lucide-react";
import { useTranslations } from "next-intl";
import { Dialog } from "radix-ui";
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
      <Dialog.Root
        open={state.open}
        onOpenChange={(open) => !open && onClose()}
      >
        <Dialog.Portal>
          <Dialog.Overlay className="fixed inset-0 z-50 bg-scrim" />
          <Dialog.Content
            aria-describedby={undefined}
            className="fixed inset-x-0 bottom-0 z-50 mx-auto flex h-dvh w-full max-w-120 flex-col gap-4.5 overflow-y-auto bg-background px-5 pt-[max(0.5rem,env(safe-area-inset-top))] pb-[max(1.5rem,env(safe-area-inset-bottom))] text-foreground outline-none"
          >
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
              <Dialog.Title className="text-center font-display text-xl leading-7 font-semibold">
                {t(category ? "edit" : "new")}
              </Dialog.Title>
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
          </Dialog.Content>
        </Dialog.Portal>
      </Dialog.Root>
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
