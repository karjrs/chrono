export type SuggestionsProps = {
  items: string[];
  onPick: (item: string) => void;
  className?: string;
};
