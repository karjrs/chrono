import type { CalendarPick, CalendarProps } from "../types";

export type CalendarSheetProps = Omit<CalendarProps, "onPick" | "onView"> & {
  open: boolean;
  onClose: () => void;
  // The last choice: at the end, or a month or year picked on the way when
  // the sheet closes before the end.
  onPick: (pick: CalendarPick) => void;
};
