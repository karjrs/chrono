import type { Entry } from "@services/entries/types";
import type { DayRange } from "@utils/helpers/dayRange";

export type TodayEntryListProps = {
  entries: Entry[];
  now: Date;
  range: DayRange;
};
