// Where the sun times are counted for. The device mode keeps the last city,
// so turning it off (or a refused permission) goes back to it.
export type Place =
  | { mode: "city"; city: string }
  | { mode: "device"; city: string; lat: number; lon: number; day: string };
