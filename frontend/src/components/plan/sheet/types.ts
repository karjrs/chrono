import type { Category } from "@services/entries/types";
import type { Plan } from "@services/plans/types";
import type { Settings } from "@services/settings/types";

type EntryType = NonNullable<Settings["entryType"][string]>;

export type PlanSheetProps = {
  open: boolean;
  onClose: () => void;
  category?: Category;
  plan?: Plan;
  plans: Plan[];
  today: string;
  rank: number;
  of: number;
  weekStart: 0 | 1;
  entryType: EntryType;
  onEntryType: (type: EntryType) => void;
  onPlan: (changes: Pick<Plan, "minutes" | "days">) => void;
  onUp: () => void;
  onDown: () => void;
  onEdit: () => void;
  onHide: () => void;
};
