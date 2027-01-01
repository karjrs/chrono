export type CategorySheetFormIconsProps = {
  value: string;
  onChange: (icon: string) => void;
  // Icon → the name of the category that has it.
  taken: Record<string, string>;
};
