import { useEffect, useState } from "react";

// Current time, re-rendering every second while `ticking` is on.
export const useNow = (ticking: boolean) => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    if (!ticking) return;
    setNow(new Date());
    const id = setInterval(() => setNow(new Date()), 1000);
    return () => clearInterval(id);
  }, [ticking]);

  return now;
};
