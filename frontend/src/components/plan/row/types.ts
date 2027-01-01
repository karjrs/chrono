import type { Category } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import type { Settings } from "@services/settings/types";

type EntryType = NonNullable<Settings["entryType"][string]>;

export type PlanRowProps = {
  category: Category;
  rank: number;
  plan: Plan;
  weekStart: 0 | 1;
  entryType: EntryType;
  onEntryType: (type: EntryType) => void;
  open: boolean;
  first: boolean;
  last: boolean;
  onToggle: () => void;
  onUp: () => void;
  onDown: () => void;
  onPlan: (changes: Pick<Plan, "minutes" | "days">) => void;
  onHide: () => void;
  onEdit: () => void;
};
