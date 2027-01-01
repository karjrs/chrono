import type { Children } from "@utils/types";

export type DayTopProps = Children & {
  heading: string;
  sub: string;
  onStep: (step: 1 | -1) => void;
  atEnd: boolean;
};
