import type { TimeValue } from "@utils/helpers/timeRange/types";

export type TimePickerProps = {
  // One value: a duration, `from` 0 and `to` its minutes. Else two hours.
  one?: boolean;
  value: TimeValue;
  category: string;
  onChange: (value: TimeValue) => void;
  // Weekday names of the start and end, when the range has a date.
  dayFrom?: string;
  dayTo?: string;
};
