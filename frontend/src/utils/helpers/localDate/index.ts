// The phone's local day as 'YYYY-MM-DD'. Never toISOString(): that is the UTC
// day, already tomorrow late in the evening in Poland.
export const toLocalDate = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");

// 'YYYY-MM-DD' → local midnight of that day.
export const fromLocalDate = (day: string) => {
  const [year, month, date] = day.split("-").map(Number);
  return new Date(year, month - 1, date);
};

// The day `days` after `day` (negative: before), by calendar, so DST never skips one.
export const shiftDay = (day: string, days: number) => {
  const date = fromLocalDate(day);
  date.setDate(date.getDate() + days);
  return toLocalDate(date);
};
