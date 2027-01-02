import { useQuery } from "@tanstack/react-query";
import { api } from "@utils/helpers/api";
import { ALL_SHOWN } from "@utils/helpers/sky/consts";
import { SETTINGS_KEY } from "./consts";
import type { Settings } from "./types";

// Settings saved on the phone by an older version lack the newer fields until
// the refetch. Such a phone was set up already, so it skips the start screen.
const withNewFields = (settings: Settings): Settings => ({
  ...settings,
  hidden: settings.hidden ?? [],
  startDone: settings.startDone ?? true,
  entryType: settings.entryType ?? { sleep: "span" },
  savedAsked: settings.savedAsked ?? [],
  calendarRings: settings.calendarRings ?? "categories",
  historyPercent: settings.historyPercent ?? false,
  timeFormat: settings.timeFormat ?? "short",
  background: settings.background ?? ALL_SHOWN,
  numbers: settings.numbers ?? { show: true, slots: ["plan", "goals", "end"] },
});

export const useSettings = () =>
  useQuery({
    queryKey: [SETTINGS_KEY],
    queryFn: () => api<Settings>("/settings"),
    select: withNewFields,
  });
