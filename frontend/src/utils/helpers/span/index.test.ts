import { describe, expect, it } from "vitest";
import { fromTimeInput, spanMinutes, splitDay, toClock, toTimeInput } from ".";

const entry = (date: string, minutes: number, from?: number, to?: number) => ({
  id: `${date}-${minutes}`,
  date,
  category: "sleep",
  name: "Night",
  minutes,
  from,
  to,
  note: "",
  createdAt: "",
  updatedAt: "",
});

describe("span", () => {
  it("writes and reads the clock", () => {
    expect(toClock(420)).toBe("7:00");
    expect(toTimeInput(425)).toBe("07:05");
    expect(fromTimeInput("23:30")).toBe(1410);
  });

  it("measures a span, over midnight too", () => {
    expect(spanMinutes("2026-12-30", 540, 600)).toBe(60);
    expect(spanMinutes("2026-12-30", 1380, 420)).toBe(480);
    expect(spanMinutes("2026-12-30", 480, 480)).toBe(1440);
    // The night the clocks go back (Warsaw) has 25 hours; an entry stops at 24.
    expect(spanMinutes("2026-10-25", 120, 120)).toBe(1440);
    expect(spanMinutes("2026-10-25", 1380, 420)).toBe(540);
  });

  it("splits an entry over midnight between its two days", () => {
    const night = entry("2026-12-31", 480, 1380, 420);
    const nap = entry("2026-12-31", 30, 840, 870);
    const before = entry("2026-12-31", 60, 0, 60);
    expect(splitDay([night, nap], []).map((e) => [e.part, e.minutes])).toEqual([
      ["to", 420],
      [undefined, 30],
    ]);
    // The day before sees the part from 23:00.
    expect(splitDay([], [night, nap, before])).toEqual([
      { ...night, part: "from", minutes: 60 },
    ]);
    // 8:00–8:00 is a whole day: 16 h the day before, 8 h on its end day.
    const whole = entry("2026-12-31", 1440, 480, 480);
    expect(splitDay([whole], []).map((e) => e.minutes)).toEqual([480]);
    expect(splitDay([], [whole]).map((e) => e.minutes)).toEqual([960]);
    // Ending at midnight leaves nothing on the end day.
    expect(splitDay([entry("2026-12-31", 60, 1380, 0)], [])).toEqual([]);
  });
});
