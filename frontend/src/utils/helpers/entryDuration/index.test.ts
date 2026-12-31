import { describe, expect, it } from "vitest";
import { getEntryDuration } from ".";

const range = {
  from: new Date("2026-01-01T00:00:00Z"),
  to: new Date("2026-01-02T00:00:00Z"),
};
const now = new Date("2026-01-01T12:00:00Z");
const entry = {
  id: "1",
  activity: "Coding",
  category: "work",
  startedAt: "2026-01-01T09:00:00Z",
  endedAt: "2026-01-01T10:30:00Z",
};
const minutes = (ms: number) => ms / 60_000;

describe("getEntryDuration", () => {
  it("measures a finished entry", () => {
    expect(minutes(getEntryDuration(entry, now, range))).toBe(90);
  });

  it("counts a running entry up to now", () => {
    const running = { ...entry, endedAt: null };
    expect(minutes(getEntryDuration(running, now, range))).toBe(180);
  });

  it("clips an entry that started the day before", () => {
    const overnight = { ...entry, startedAt: "2025-12-31T23:00:00Z" };
    expect(minutes(getEntryDuration(overnight, now, range))).toBe(630);
  });
});
