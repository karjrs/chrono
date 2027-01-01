// Minutes of the day; one value (a duration) has `from` 0 and `to` its length.
export type TimeValue = { from: number; to: number };

export type TimeGrab = TimeValue & {
  what: "from" | "to" | "new";
  len: number;
  // Dial minute of the last move and the turn summed since the touch.
  last: number;
  sum: number;
  drawn?: boolean;
};
