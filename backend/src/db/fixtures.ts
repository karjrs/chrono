const today = (hours: number, minutes = 0) => {
  const date = new Date();
  date.setHours(hours, minutes, 0, 0);
  return date;
};

export const seedEntries = [
  {
    activity: "Morning run",
    category: "sport",
    startedAt: today(7),
    endedAt: today(7, 40),
  },
  {
    activity: "Deep work",
    category: "work",
    startedAt: today(9),
    endedAt: today(11, 30),
  },
];
