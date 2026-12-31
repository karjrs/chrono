"use client";

import { Button } from "@components/common/ui/button";
import {
  Sheet,
  SheetClose,
  SheetContent,
  SheetTitle,
} from "@components/common/ui/sheet";
import { cn } from "@utils/helpers/cn";
import { formatMinutes } from "@utils/helpers/formatMinutes";
import { Copy, SquarePen, Trash2, X } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntriesMenuProps } from "./types";

// design/MenuWpisu.dc.html + AkcjeWpisu.dc.html: a small sheet with the
// entry's actions.
export const EntriesMenu = ({
  entry,
  onClose,
  onEdit,
  onRepeat,
  onRemove,
}: EntriesMenuProps) => {
  const t = useTranslations("entries.menu");
  const tCategory = useTranslations("common.categories");
  const actions = [
    { key: "edit", Icon: SquarePen, run: onEdit },
    { key: "repeat", Icon: Copy, run: onRepeat },
    { key: "delete", Icon: Trash2, run: onRemove },
  ] as const;

  return (
    <Sheet open={!!entry} onOpenChange={(open) => !open && onClose()}>
      <SheetContent className="gap-3 pb-[max(1.125rem,env(safe-area-inset-bottom))]">
        {entry && (
          <>
            <div className="flex items-center justify-between">
              <div>
                <SheetTitle>{entry.name}</SheetTitle>
                <p className="text-sm leading-5 font-semibold text-muted-foreground">
                  {tCategory(entry.category)}, {formatMinutes(entry.minutes)}
                </p>
              </div>
              <SheetClose asChild>
                <Button
                  type="button"
                  variant="soft"
                  size="icon"
                  aria-label={t("close")}
                >
                  <X aria-hidden />
                </Button>
              </SheetClose>
            </div>
            <div className="-mx-3 flex flex-col">
              {actions.map(({ key, Icon, run }) => (
                <button
                  key={key}
                  type="button"
                  onClick={() => run(entry)}
                  className={cn(
                    "flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left text-[15px] font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                    key === "delete" ? "text-destructive" : "text-foreground",
                  )}
                >
                  <Icon aria-hidden size={20} />
                  {t(key)}
                </button>
              ))}
            </div>
          </>
        )}
      </SheetContent>
    </Sheet>
  );
};
