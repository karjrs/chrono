import { useCreateEntry } from "@services/entries/create";
import { useDeleteEntry } from "@services/entries/delete";
import type { Entry } from "@services/entries/types";
import { Trash2 } from "lucide-react";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { UNDO_MS } from "./consts";

// Undo re-creates it with the same id and createdAt, so it returns to its place.
export const useRemoveEntry = () => {
  const t = useTranslations("entrySheet");
  const tErrors = useTranslations("errors");
  const createEntry = useCreateEntry();
  const deleteEntry = useDeleteEntry();
  const failed = () => toast.error(tErrors("unexpected"));

  return ({ updatedAt, ...entry }: Entry) => {
    deleteEntry.mutate(entry.id, { onError: failed });
    toast(t("deleted", { name: entry.name }), {
      duration: UNDO_MS,
      icon: <Trash2 size={18} strokeWidth={2.4} className="text-toast-error" />,
      action: {
        label: t("undo"),
        onClick: () => {
          createEntry.mutate(entry, { onError: failed });
          toast.info(t("restored", { name: entry.name }));
        },
      },
    });
  };
};
