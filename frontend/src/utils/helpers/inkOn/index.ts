import { INK_DARK, INK_LIGHT } from "./consts";

// WCAG relative luminance of "#rrggbb".
const luminance = (hex: string) => {
  const [r, g, b] = [1, 3, 5].map((at) => {
    const value = Number.parseInt(hex.slice(at, at + 2), 16) / 255;
    return value <= 0.03928 ? value / 12.92 : ((value + 0.055) / 1.055) ** 2.4;
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};

export const contrast = (a: string, b: string) => {
  const [light, dark] = [luminance(a), luminance(b)].sort((x, y) => y - x);
  return (light + 0.05) / (dark + 0.05);
};

// The text colour on a category colour: dark or white, whichever reads better.
export const inkOn = (background: string) =>
  contrast(background, INK_DARK) >= contrast(background, INK_LIGHT)
    ? INK_DARK
    : INK_LIGHT;
