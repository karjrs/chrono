// 70 → "1 h 10 min", 45 → "45 min", 480 → "8 h". Never "1 h 10".
export const formatMinutes = (total: number) => {
  const hours = Math.floor(total / 60);
  const minutes = total % 60;
  if (hours === 0) return `${minutes} min`;
  return minutes === 0 ? `${hours} h` : `${hours} h ${minutes} min`;
};
