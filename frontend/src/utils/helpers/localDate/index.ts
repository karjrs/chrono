// The phone's local day as 'YYYY-MM-DD'. Never toISOString(): that is the UTC
// day, already tomorrow late in the evening in Poland.
export const toLocalDate = (date = new Date()) =>
  [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
