import type { CSSProperties, Ref } from "react";

export type ClockHourDotProps = {
  night: boolean;
  className?: string;
  style?: CSSProperties;
  ref?: Ref<HTMLSpanElement>;
};
