import type { ReactNode } from "react";

export type TapeStep = -1 | 0 | 1;

export type ClockTapeProps = {
  // One per panel; the panel that lands keeps its key, so it keeps its values.
  keyOf: (step: TapeStep) => string;
  render: (step: TapeStep) => ReactNode;
  onStep: (step: 1 | -1) => void;
  // No day after this one (the future).
  atEnd: boolean;
  // Up for a longer range, down for a shorter one; only where ranges exist.
  range?: {
    onStep: (step: 1 | -1) => void;
    longer: boolean;
    shorter: boolean;
  };
};
