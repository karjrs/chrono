export type EntriesDaysProps = {
  days: { date: string; minutes: number }[];
  selected: string;
  today: string;
  onPick: (date: string) => void;
};
