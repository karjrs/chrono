import { useEffect, useState } from "react";

export const useNow = () => {
  const [now, setNow] = useState(() => new Date());

  useEffect(() => {
    const tick = () => setNow(new Date());
    const id = setInterval(tick, 60_000);
    // Back from the background (a night later) the day must be today at once.
    const back = () => document.visibilityState === "visible" && tick();
    document.addEventListener("visibilitychange", back);
    return () => {
      clearInterval(id);
      document.removeEventListener("visibilitychange", back);
    };
  }, []);

  return now;
};
