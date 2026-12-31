export type Scope = "day" | "week" | "month" | "year";

// Local days 'YYYY-MM-DD', both included, and how many days that is.
export type Period = { from: string; to: string; days: number };
