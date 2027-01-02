import type { Scope } from "@utils/helpers/period/types";

export type GaugeNumbersArgs = {
  scope: Scope;
  offset: number;
  first?: number;
};

// A number's value and its caption.
export type NumberText = [string, string];
