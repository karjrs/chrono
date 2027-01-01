// The CSS variables a category's colour is read through: its colour, the ink
// on it, the goal and wash shades. Plum is dark, so it has its own.
export const categoryVars = (id: string, color: string) => {
  const plum = color === "plum" ? "-plum" : "";
  return {
    [`--cat-${id}`]: `var(--c-${color})`,
    [`--ink-${id}`]: `var(--c${plum}-foreground)`,
    [`--goal-${id}`]: `var(--goal${plum})`,
    [`--goal-on-${id}`]: `var(--goal-on${plum})`,
    [`--wash-${id}`]: `var(--wash${plum})`,
  };
};
