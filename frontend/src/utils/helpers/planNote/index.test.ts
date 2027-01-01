import { describe, expect, it } from "vitest";
import { planNote } from ".";

describe("planNote", () => {
  it("reads 7 h 55 min, 8 h and 8 h 5 min of an 8 h plan", () => {
    expect(planNote(475, 480)).toBe("of");
    expect(planNote(480, 480)).toBe("done");
    expect(planNote(485, 480)).toBe("extra");
  });

  it("tells a day without a plan apart from time on it", () => {
    expect(planNote(0, 0)).toBe("noPlan");
    expect(planNote(30, 0)).toBe("extra");
  });
});
