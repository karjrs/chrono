import { WARSAW } from "./consts";

const RAD = Math.PI / 180;

// [sunrise, sunset] of `date` in minutes after local midnight, from
// design/Main.dc.html. An approximation, good to a few minutes.
export const getSunTimes = (date: Date, { lat, lon } = WARSAW) => {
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
  const hourAngle =
    Math.acos(
      (Math.sin(-0.833 * RAD) - Math.sin(lat * RAD) * Math.sin(declination)) /
        (Math.cos(lat * RAD) * Math.cos(declination)),
    ) / RAD;
  // getTimezoneOffset at noon, so the DST change night doesn't matter.
  const noon =
    720 - 4 * lon - equationOfTime - new Date(y, m, d, 12).getTimezoneOffset();
  return [noon - 4 * hourAngle, noon + 4 * hourAngle] as const;
};
