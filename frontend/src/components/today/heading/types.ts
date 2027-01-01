import type { Scope } from "@utils/helpers/period/types";

export type TodayHeadingProps = {
  heading: string;
  sub: string;
  scope: Scope;
  onOpen: () => void;
  steps?: { onPrevious: () => void; onNext: () => void; atEnd: boolean };
};
