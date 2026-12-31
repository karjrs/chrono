import type { Entry } from "@services/entries/types";

export type TodayTimerProps = {
  running: Entry;
  now: Date;
};
