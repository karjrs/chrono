"use client";

import { BottomSheet } from "@components/common/ui/bottomSheet";
import { useCategoryInfo } from "@hooks/categories/useCategoryInfo";
import { useTimeText } from "@hooks/time/useTimeText";
import { cn } from "@utils/helpers/cn";
import { Copy, SquarePen, Star, Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import type { EntriesMenuProps } from "./types";

export const EntriesMenu = ({
  entry,
  onClose,
  onEdit,
  onRepeat,
  onKeep,
  onRemove,
}: EntriesMenuProps) => {
  const formatMinutes = useTimeText();
  const t = useTranslations("entries.menu");
  const { name: categoryName } = useCategoryInfo();
  const actions = [
    { key: "edit", Icon: SquarePen, run: onEdit },
    { key: "repeat", Icon: Copy, run: onRepeat },
    { key: "keep", Icon: Star, run: onKeep },
    { key: "delete", Icon: Trash2, run: onRemove },
  ] as const;

  return (
    <BottomSheet
      open={!!entry}
      onClose={onClose}
      heading={entry?.name}
      sub={
        entry
          ? `${categoryName(entry.category)}, ${formatMinutes(entry.minutes)}`
          : undefined
      }
      grab="all"
    >
      {entry && (
        <div className="-mx-3 flex flex-col">
          {actions.map(({ key, Icon, run }) => (
            <button
              key={key}
              type="button"
              onClick={() => run(entry)}
              className={cn(
                "flex min-h-12 items-center gap-3 rounded-2xl px-3 text-left text-body font-bold outline-none focus-visible:ring-3 focus-visible:ring-ring/50",
                key === "delete" ? "text-destructive" : "text-foreground",
              )}
            >
              <Icon aria-hidden size={20} />
              {t(key)}
            </button>
          ))}
        </div>
      )}
    </BottomSheet>
  );
};
