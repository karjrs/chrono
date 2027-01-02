// On an arc 130 units from the big clock's centre (175, 120), 6.6° apart.
export const DOTS = [0, 1, 2, 3].map((i) => {
  const angle = ((i - 1.5) * 6.6 * Math.PI) / 180;
  return { cx: 175 + 130 * Math.cos(angle), cy: 120 + 130 * Math.sin(angle) };
});
