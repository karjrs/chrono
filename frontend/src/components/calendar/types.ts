import type { Category } from "@services/entries/types";
import type { Scope } from "@utils/helpers/period/types";

export type CalendarView = "days" | "months" | "years";

// A day, the first day of a week (any weekday), of a month or of a year.
export type CalendarPick = { scope: Scope; from: string };

export type CalendarProps = {
  // Where it was opened; the choice ends there.
  level: Scope;
  // The day or the first day of the period on screen.
  selected: string;
  today: string;
  weekStart: number;
  // `final` ends the choice; otherwise a month or year picked on the way,
  // shown if the calendar closes now.
  onPick: (pick: CalendarPick, final: boolean) => void;
  onView?: (view: CalendarView) => void;
  // The Log, the Plan and the entry form show days only.
  dayOnly?: boolean;
  // The Plan: the future can be picked and there are no rings.
  future?: boolean;
  // Rings of this category only, against its plan.
  category?: Category;
};
