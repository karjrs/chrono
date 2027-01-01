export type CalendarCellPart = { color: string; share: number };

export type CalendarCellProps = {
  text: string | number;
  label: string;
  at: string;
  // A month or a year: 72 px instead of a day's 44.
  big?: boolean;
  // The ring: the part of the period with entries, in one colour…
  part?: number;
  tone?: string;
  // …or split by category; the selection then sits inside the ring.
  split?: boolean;
  parts?: CalendarCellPart[];
  on?: boolean;
  band?: boolean;
  today?: boolean;
  off?: boolean;
  out?: boolean;
  tab?: boolean;
  onPick: () => void;
};
