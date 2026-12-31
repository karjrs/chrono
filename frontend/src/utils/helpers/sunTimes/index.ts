import { WARSAW } from "./consts";

const RAD = Math.PI / 180;

export const getSunTimes = (
  date: Date,
  { lat, lon }: { lat: number; lon: number } = WARSAW,
) => {
  const y = date.getFullYear();
  const m = date.getMonth();
  const d = date.getDate();
  const dayOfYear = Math.round(
    (new Date(y, m, d).getTime() - new Date(y, 0, 0).getTime()) / 86_400_000,
  );
  const declination =
    23.44 * RAD * Math.sin((2 * Math.PI * (284 + dayOfYear)) / 365);
  const b = (2 * Math.PI * (dayOfYear - 81)) / 364;
  const equationOfTime =
    9.87 * Math.sin(2 * b) - 7.53 * Math.cos(b) - 1.5 * Math.sin(b);
  // Past ±1 the sun never sets (-1) or never rises (1).
  const cosine =
    (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(declination)) /
    (Math.cos(lat * RAD) * Math.cos(declination));
  const hourAngle = Math.acos(Math.min(1, Math.max(-1, cosine))) / RAD;
  // getTimezoneOffset at noon, so the DST change night doesn't matter.
  const noon =
    720 - 4 * lon - equationOfTime - new Date(y, m, d, 12).getTimezoneOffset();
  if (hourAngle === 180) return [0, 1440] as const;
  return [noon - 4 * hourAngle, noon + 4 * hourAngle] as const;
};
