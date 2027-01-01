export type ClockDurationProps = {
  minutes: number;
  // While a value glides the minutes stay, with two digits, so it does not jump.
  running?: boolean;
  unitClassName: string;
  className?: string;
};
