export type StepperProps = {
  // What is shown between the buttons, e.g. "8 h".
  value: string;
  onLess: () => void;
  onMore: () => void;
  // Button names, e.g. "Sleep: 15 minutes less".
  lessLabel: string;
  moreLabel: string;
  lessDisabled?: boolean;
  moreDisabled?: boolean;
  className?: string;
};
