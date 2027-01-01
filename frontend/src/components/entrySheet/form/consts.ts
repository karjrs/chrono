// The first hours of a from–to category before it has an entry.
export const HOURS: Record<string, { from: string; to: string }> = {
  sleep: { from: "23:00", to: "07:00" },
};
export const HOURS_FALLBACK = { from: "09:00", to: "10:00" };
