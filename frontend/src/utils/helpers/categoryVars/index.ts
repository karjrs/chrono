import type { CSSProperties } from "react";

// The CSS variables a category's colour is read through: its colour, the ink
// on it, the goal shades and the landscape's. Plum is dark, so it has its own.
export const categoryVars = (id: string, color: string) => {
  const plum = color === "plum" ? "-plum" : "";
  return {
    [`--cat-${id}`]: `var(--c-${color})`,
    [`--ink-${id}`]: `var(--c${plum}-foreground)`,
    [`--goal-${id}`]: `var(--goal${plum})`,
    [`--goal-on-${id}`]: `var(--goal-on${plum})`,
    [`--sky-cat-${id}`]: plum ? "var(--sky-plum)" : `var(--c-${color})`,
  };
};

// Selections inside `id`'s UI (bg-pick, text-pick-foreground, the switch)
// take its colour.
export const pickVars = (id: string) =>
  ({
    "--pick": `var(--cat-${id})`,
    "--pick-ink": `var(--ink-${id})`,
    "--pick-thumb": "var(--card)",
  }) as CSSProperties;
