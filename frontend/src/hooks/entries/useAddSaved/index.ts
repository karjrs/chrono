import { useCreateEntry } from "@services/entries/create";
import type { Saved } from "@services/saved/types";
import { timeOn } from "@utils/helpers/span";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

export const useAddSaved = () => {
  const tErrors = useTranslations("errors");
  const createEntry = useCreateEntry();

  return (list: Saved[], date: string) => {
    for (const { category, name, ...time } of list) {
      createEntry.mutate(
        {
          id: crypto.randomUUID(),
          date,
          category,
          name,
          note: "",
          ...timeOn(date, time),
        },
        { onError: () => toast.error(tErrors("unexpected")) },
      );
    }
  };
};
