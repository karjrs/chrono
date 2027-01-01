export type CategorySheetFormColorsProps = {
  value: string;
  onChange: (color: string) => void;
  // Colour → the name of the category that has it.
  taken: Record<string, string>;
};
