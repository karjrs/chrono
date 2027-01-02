// Entries and plans step by 15 minutes, so every rounded time does too.
export const round15 = (minutes: number) => Math.round(minutes / 15) * 15;

// Time that runs out (to bedtime, to midnight) rounds down, never below 15.
export const down15 = (minutes: number) =>
  Math.max(15, Math.floor(minutes / 15) * 15);
