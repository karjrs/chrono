import { readFileSync } from "node:fs";
import { CATEGORY_COLORS } from "@components/category/consts";
import { describe, expect, it } from "vitest";
import { contrast, inkOn } from ".";
import { INK_DARK, INK_LIGHT } from "./consts";

// The ink tokens in globals.css are what inkOn picks, in both themes.
const css = readFileSync(`${process.cwd()}/src/app/globals.css`, "utf8");
const theme = (selector: string) => {
  const block = css.slice(css.indexOf(`${selector} {`));
  const body = block.slice(0, block.indexOf("}"));
  return (name: string) =>
    body.match(new RegExp(`--${name}:\\s*(#[0-9a-f]{6})`, "i"))?.[1];
};

describe("inkOn", () => {
  it("picks dark on light colours and white on dark ones", () => {
    expect(inkOn("#e6dff2")).toBe(INK_DARK);
    expect(inkOn("#5b5487")).toBe(INK_LIGHT);
    expect(contrast("#000000", "#ffffff")).toBeCloseTo(21);
  });

  it.each([":root", ".dark"])(
    "matches every palette colour in %s",
    (selector) => {
      const token = theme(selector);
      for (const color of CATEGORY_COLORS) {
        const background = token(`c-${color}`);
        const ink = token(
          color === "plum" ? "c-plum-foreground" : "c-foreground",
        );
        expect(background, color).toBeDefined();
        expect(ink?.toLowerCase(), color).toBe(inkOn(background ?? ""));
        expect(
          contrast(background ?? "", ink ?? ""),
          color,
        ).toBeGreaterThanOrEqual(4.5);
      }
    },
  );
});
