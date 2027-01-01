import { useEntries } from "@services/entries";
import type { Entry } from "@services/entries/types";
import { useSaved } from "@services/saved";
import { useCreateSaved } from "@services/saved/create";
import { useSettings } from "@services/settings";
import { useUpdateSettings } from "@services/settings/update";
import { shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { useTranslations } from "next-intl";
import { toast } from "sonner";
import { ASK_AFTER, ASK_DAYS, ASK_FOR } from "./consts";

// After an entry is added: true when it asked "Keep as a routine?" in place
// of the usual toast.
export const useAskRoutine = () => {
  const t = useTranslations("entrySheet.ask");
  const tErrors = useTranslations("errors");
  const today = toLocalDate();
  // The form's query for the recent names: already loaded.
  const recent =
    useEntries({ from: shiftDay(today, 1 - ASK_DAYS), to: today }).data ?? [];
  const routines = useSaved().data ?? [];
  const settings = useSettings().data;
  const updateSettings = useUpdateSettings();
  const createSaved = useCreateSaved();
  const onError = () => toast.error(tErrors("unexpected"));

  return (entry: Entry) => {
    const name = entry.name.toLowerCase();
    const key = `${entry.category}/${name}`;
    const same = (other: Pick<Entry, "category" | "name">) =>
      other.category === entry.category && other.name.toLowerCase() === name;
    if (
      !settings ||
      settings.savedAsked.includes(key) ||
      routines.some(same) ||
      recent.filter((other) => other.id !== entry.id && same(other)).length +
        1 <
        ASK_AFTER
    )
      return false;

    updateSettings.mutate(
      { savedAsked: [...settings.savedAsked, key] },
      { onError },
    );
    toast.success(t("text"), {
      duration: ASK_FOR,
      action: {
        label: t("save"),
        onClick: () => {
          const { category, minutes, from, to } = entry;
          createSaved.mutate(
            {
              id: crypto.randomUUID(),
              category,
              name: entry.name,
              minutes,
              from,
              to,
            },
            { onError },
          );
          toast.success(t("saved", { name: entry.name }));
        },
      },
    });
    return true;
  };
};
