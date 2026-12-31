import { describe, expect, it } from "vitest";
import { fromLocalDate, shiftDay, toLocalDate } from ".";

describe("toLocalDate", () => {
  it("keeps a late-evening time on its local day", () => {
    expect(toLocalDate(new Date(2026, 0, 1, 23, 30))).toBe("2026-01-01");
    expect(toLocalDate(new Date(2026, 11, 31, 0, 0))).toBe("2026-12-31");
  });

  it("is not shifted by daylight saving changes", () => {
    expect(toLocalDate(new Date(2026, 2, 29, 0, 30))).toBe("2026-03-29");
    expect(toLocalDate(new Date(2026, 9, 25, 23, 30))).toBe("2026-10-25");
  });
});

describe("shiftDay", () => {
  it("moves by calendar days across months, years and DST", () => {
    expect(shiftDay("2026-12-31", 1)).toBe("2027-01-01");
    expect(shiftDay("2026-03-01", -1)).toBe("2026-02-28");
    expect(shiftDay("2026-03-28", 1)).toBe("2026-03-29");
    expect(shiftDay("2026-03-29", 1)).toBe("2026-03-30");
    expect(shiftDay("2026-10-25", -1)).toBe("2026-10-24");
  });

  it("round-trips through fromLocalDate", () => {
    expect(toLocalDate(fromLocalDate("2026-10-25"))).toBe("2026-10-25");
  });
});
