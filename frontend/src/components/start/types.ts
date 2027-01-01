import type { Plan } from "@services/plans/types";
import type { Settings } from "@services/settings/types";

export type StartProps = {
  settings: Settings;
  plans: Plan[];
  today: string;
};
