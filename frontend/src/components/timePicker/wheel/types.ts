export type TimePickerWheelProps = {
  values: number[];
  value: number;
  onChange: (value: number) => void;
  label: string;
  // Page Up / Down moves this many rows.
  page: number;
  focus?: boolean;
};

export type WheelMotion = {
  raf: number;
  timer: number;
  // The scrollTop set by code, so its scroll event is not read as a user's.
  set: number | null;
  busy: boolean;
  goal: number | null;
  dropped: number;
  drag: {
    y: number;
    top: number;
    zoom: number;
    past: [number, number][];
    on: boolean;
  } | null;
};
