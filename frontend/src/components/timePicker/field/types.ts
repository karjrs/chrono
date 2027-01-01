import type { MouseEventHandler, Ref } from "react";

export type TimePickerFieldProps = {
  label: string;
  text: string;
  // Nothing picked yet: the text is a muted prompt.
  empty?: boolean;
  // Shown after the text, muted: the length of a range.
  aside?: string;
  // Under the field: the split of a range over midnight.
  under?: string;
  error?: string;
  "aria-label": string;
  onOpen: MouseEventHandler<HTMLButtonElement>;
  ref?: Ref<HTMLButtonElement>;
};
