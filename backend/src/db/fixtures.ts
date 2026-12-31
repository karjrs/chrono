const now = new Date();
// The server's local day; fine for demo data.
const today = [
  now.getFullYear(),
  String(now.getMonth() + 1).padStart(2, "0"),
  String(now.getDate()).padStart(2, "0"),
].join("-");

export const seedEntries = [
  { date: today, category: "sleep", name: "Sen", minutes: 7 * 60 + 30 },
  { date: today, category: "sport", name: "Bieganie", minutes: 40 },
  { date: today, category: "work", name: "Praca", minutes: 2 * 60 + 30 },
];
