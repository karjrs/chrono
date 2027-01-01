import type { TimeValue } from "@utils/helpers/timeRange/types";

export type TimePickerDialProps = {
  value: TimeValue;
  one: boolean;
  category: string;
  onChange: (value: TimeValue) => void;
  onHold: (held: boolean) => void;
  held: boolean;
  total: string;
  note: string;
};
