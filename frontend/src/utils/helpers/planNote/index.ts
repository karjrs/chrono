// Says what is there, never what is missing or too much.
export const planNote = (minutes: number, goal: number) =>
  goal === 0
    ? minutes
      ? "extra"
      : "noPlan"
    : minutes > goal
      ? "extra"
      : minutes === goal
        ? "done"
        : "of";
