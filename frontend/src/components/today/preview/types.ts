import type { Category, Entry } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import type { Settings } from "@services/settings/types";
import type { Period, Scope } from "@utils/helpers/period/types";
import type { YEAR_VIEWS } from "./consts";

export type PreviewView = (typeof YEAR_VIEWS)[number];

export type TodayPreviewProps = {
  category: Category;
  scope: Scope;
  period: Period;
  today: string;
  settings: Settings;
  plans: Plan[];
  entries: Entry[];
  wide: Entry[];
  minutes: number;
  // The period's plan; 0 when the category has none in it.
  goal: number;
  rank: number;
  onEdit: (entry: Entry) => void;
  onMore: (entry: Entry) => void;
  // A year also has its two maps; any other range shows their chart.
  view: PreviewView;
  onNextView: () => void;
  // One dot per shown category, under the name; its own is its icon.
  dots: { count: number; active: number };
  onEditCategory: () => void;
};
