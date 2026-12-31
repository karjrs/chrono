export type ClockBigProps = {
  // Minutes per category, in CATEGORIES order.
  minutes: number[];
  // Minutes in the period: 1440 for a day, 10 080 for a week…
  cap: number;
  // The total shown in the middle (whole hours for a month or year).
  total: number;
  // Under the total, e.g. "of 24 h".
  sub: string;
  // Read out instead of the drawing.
  label: string;
  icon: "sun" | "moon" | "calendar";
  // Day view only: [sunrise, sunset] in minutes of the day.
  sun?: readonly [number, number];
  // Today only: minutes since midnight, a dot on the day band.
  now?: number;
};
