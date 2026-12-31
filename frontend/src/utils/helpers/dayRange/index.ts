export type DayRange = { from: Date; to: Date };

// The local calendar day containing `date`.
export const getDayRange = (date = new Date()): DayRange => {
  const from = new Date(date);
  from.setHours(0, 0, 0, 0);
  const to = new Date(from);
  to.setDate(to.getDate() + 1);
  return { from, to };
};
