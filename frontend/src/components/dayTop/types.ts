import type { ReactNode } from "react";

export type DayTopProps = {
  heading: string;
  sub: string;
  onStep: (step: 1 | -1) => void;
  atEnd: boolean;
  // The clock of a day, for the middle and the two beside it.
  clock: (date: string) => ReactNode;
  calendar: {
    date: string;
    today: string;
    onPick: (date: string) => void;
    // The Plan goes into the future.
    future?: boolean;
  };
};
