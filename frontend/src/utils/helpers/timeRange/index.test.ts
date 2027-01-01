import { describe, expect, it } from "vitest";
import { dialDigit, grabAt, grabMove, moveStart, rangeLength } from ".";

const night = { from: 23 * 60, to: 7 * 60 };
const digits = (
  ...args: Parameters<typeof dialDigit> extends [number, ...infer R] ? R : never
) => Array.from({ length: 12 }, (_, i) => dialDigit(i, ...args));
// Dial minutes of a clock hour.
const hour = (h: number) => h * 60;
// Drags in small steps, as a finger does.
const drag = (
  value: { from: number; to: number },
  from: number,
  to: number,
  one = false,
) => {
  const { grab, next } = grabAt(value, from, one);
  let shown = next;
  const step = Math.sign(to - from) * 5;
  for (let at = from + step; step && Math.abs(to - at) >= 5; at += step)
    shown = grabMove(grab, ((at % 720) + 720) % 720, one) ?? shown;
  return grabMove(grab, ((to % 720) + 720) % 720, one) ?? shown;
};

describe("timeRange", () => {
  it("measures a range, a whole day when the hours are equal", () => {
    expect(rangeLength(night)).toBe(480);
    expect(rangeLength({ from: 480, to: 480 })).toBe(1440);
  });

  it("moves the whole range with its start", () => {
    expect(moveStart(night, 0)).toEqual({ from: 0, to: 480 });
    expect(moveStart(night, 22 * 60)).toEqual({ from: 1320, to: 360 });
  });

  it("drags the end, keeping the start", () => {
    expect(drag(night, hour(7), hour(6.5))).toEqual({ from: 1380, to: 390 });
  });

  it("drags the start 1.5 h past twelve to 0:30, not 12:30", () => {
    expect(drag(night, hour(11), hour(12.5))).toEqual({ from: 30, to: 510 });
  });

  it("picks a start with the same length, and draws a new range", () => {
    const work = { from: 0, to: 480 };
    expect(grabAt({ from: 120, to: 600 }, hour(9), false).next).toEqual({
      from: 540,
      to: 1020,
    });
    expect(drag(work, hour(9), hour(13))).toEqual({ from: 540, to: 780 });
  });

  it("stops the end at a whole day and 15 minutes after the start", () => {
    const whole = drag(night, hour(7), hour(7) + 1440);
    expect(whole).toEqual({ from: 1380, to: 1380 });
    expect(drag(whole, hour(11), hour(10.75))).toEqual({
      from: 1380,
      to: 1365,
    });
    expect(drag(night, hour(7), hour(-1.5))).toEqual({ from: 1380, to: 1395 });
  });

  it("sets one value from zero and goes on past a lap", () => {
    const none = { from: 0, to: 0 };
    expect(grabAt(none, 180, true).next).toEqual({ from: 0, to: 180 });
    expect(drag(none, 180, 180 + 720, true)).toEqual({ from: 0, to: 900 });
    expect(drag({ from: 0, to: 60 }, 60, -60, true)).toEqual({
      from: 0,
      to: 0,
    });
  });

  it("numbers the dial", () => {
    const plain = [12, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
    expect(digits(night, false)).toEqual(plain);
    expect(digits({ from: 560, to: 1005 }, false)).toEqual(plain);
    expect(digits({ from: 480, to: 1350 }, false)).toEqual([
      12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 11,
    ]);
    expect(digits(night, false, true)).toEqual([
      24, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23,
    ]);
    expect(digits({ from: 30, to: 510 }, false, true)[0]).toBe(12);
    expect(digits({ from: 0, to: 480 }, false, true)[0]).toBe(0);

    const one = (to: number) => digits({ from: 0, to }, true);
    expect(one(0)[0]).toBe(0);
    expect(one(15)[0]).toBe(12);
    expect(one(720)[0]).toBe(12);
    expect(one(735)).toEqual([24, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23]);
  });
});
