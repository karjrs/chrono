import { useCreateEntry } from "@services/entries/create";
import type { Entry } from "@services/entries/types";
import { useCreateSaved } from "@services/saved/create";
import { timeOn } from "@utils/helpers/span";
import { useTranslations } from "next-intl";
import { toast } from "sonner";

export const useEntryActions = () => {
  const t = useTranslations("entries");
  const tSheet = useTranslations("entrySheet");
  const tErrors = useTranslations("errors");
  const createEntry = useCreateEntry();
  const createSaved = useCreateSaved();
  const failed = () => toast.error(tErrors("unexpected"));

  const repeat = (
    { category, name, minutes, note, from, to }: Entry,
    date: string,
  ) => {
    createEntry.mutate(
      {
        id: crypto.randomUUID(),
        date,
        category,
        name,
        note,
        ...timeOn(date, { minutes, from, to }),
      },
      { onError: failed },
    );
    toast.success(tSheet("repeated", { name }));
  };

  const keep = ({ category, name, minutes, from, to }: Entry) => {
    createSaved.mutate(
      { id: crypto.randomUUID(), category, name, minutes, from, to },
      { onError: failed },
    );
    toast.success(t("kept", { name }));
  };

  return { repeat, keep };
};
