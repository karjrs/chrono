import { useState } from "react";
import { SHARED_DAY_KEY } from "./consts";

// The Log and the Plan show the same day. Only the Plan goes into the
// future; the Log shows today then.
export const useSharedDay = (
  today: string,
  future: boolean,
  asked?: string | null,
) => {
  const [date, setDate] = useState(
    () => asked ?? sessionStorage.getItem(SHARED_DAY_KEY) ?? today,
  );
  const move = (next: string) => {
    sessionStorage.setItem(SHARED_DAY_KEY, next);
    setDate(next);
  };
  return [!future && date > today ? today : date, move] as const;
};
