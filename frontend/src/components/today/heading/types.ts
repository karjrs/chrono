import type { Scope } from "@utils/helpers/period/types";

export type TodayHeadingProps = {
  heading: string;
  sub: string;
  scope: Scope;
  onScope: (scope: Scope) => void;
};
