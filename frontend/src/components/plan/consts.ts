// Mirror backend/src/routes/plans/schemas.ts: 15 min to 24 h, steps of 15.
export const PLAN_MIN = 15;
export const PLAN_MAX = 24 * 60;
export const PLAN_STEP = 15;

// 1 Monday … 7 Sunday, from the week start in the settings.
export const WEEK = {
  0: [7, 1, 2, 3, 4, 5, 6],
  1: [1, 2, 3, 4, 5, 6, 7],
} as const;
