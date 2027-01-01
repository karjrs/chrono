import type { EntryFormValues } from "./types";

export const defaultValues: EntryFormValues = {
  category: "",
  name: "",
  hours: "",
  minutes: "",
  span: false,
  auto: false,
  autoDays: [1, 2, 3, 4, 5, 6, 7],
  from: "",
  to: "",
  date: "",
  note: "",
};
