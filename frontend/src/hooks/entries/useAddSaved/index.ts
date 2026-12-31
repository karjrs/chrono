import { useCreateEntry } from "@services/entries/create";
import type { Saved } from "@services/saved/types";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

export const useAddSaved = () => {
  const tErrors = useTranslations("errors");
  const createEntry = useCreateEntry();

  return (list: Saved[], date: string) => {
    for (const { category, name, minutes } of list) {
      createEntry.mutate(
        { id: crypto.randomUUID(), date, category, name, minutes, note: "" },
        { onError: () => toast.error(tErrors("unexpected")) },
      );
    }
  };
};
