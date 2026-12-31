export const wholeHours = (minutes: number) =>
  minutes >= 60 ? Math.round(minutes / 60) * 60 : minutes;
