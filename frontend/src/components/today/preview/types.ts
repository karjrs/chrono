import type { Category, Entry } from "@services/entries/types";
import type { Settings } from "@services/settings/types";
import type { Period, Scope } from "@utils/helpers/period/types";

export type TodayPreviewProps = {
  category: Category;
  scope: Scope;
  period: Period;
  today: string;
  settings: Settings;
  entries: Entry[];
  wide: Entry[];
  minutes: number;
  goal: number;
  rank: number;
  onEdit: (entry: Entry) => void;
  onMore: (entry: Entry) => void;
};
