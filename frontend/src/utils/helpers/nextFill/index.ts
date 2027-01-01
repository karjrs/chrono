import type { Saved } from "@services/saved/types";

// How long until an automatic routine falls due while the app stays open: the
// end of a from–to one later today, else the next day.
export const nextFill = (now: Date, saved: Saved[]) => {
  const minute = now.getHours() * 60 + now.getMinutes();
  const ends = saved.flatMap(({ auto, to }) =>
    auto && to != null && to > minute ? [to] : [],
  );
  const at = Math.min(24 * 60, ...ends);
  return (
    (at - minute) * 60_000 - now.getSeconds() * 1000 - now.getMilliseconds()
  );
};
