import { useState } from "react";

// Which of `count` views is open, kept on this phone only. Screens using it
// render client-only, so localStorage is there on the first render.
export const useStoredView = (key: string, count: number) => {
  const [view, setView] = useState(() => {
    const stored = Number(localStorage.getItem(key));
    return Number.isInteger(stored) && stored >= 0 && stored < count
      ? stored
      : 0;
  });
  // 1 the next view, -1 the previous one, round.
  const step = (by: 1 | -1 = 1) => {
    const value = (view + by + count) % count;
    localStorage.setItem(key, String(value));
    setView(value);
  };
  return [view, step] as const;
};
