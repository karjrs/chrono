import today from "@i18n/pl/today.json";
import { renderHook } from "@testing-library/react";
import { getPeriod } from "@utils/helpers/period";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { useRangeLabel } from ".";

const wrapper = ({ children }: { children: ReactNode }) => (
  <NextIntlClientProvider locale="pl" messages={{ today }}>
    {children}
  </NextIntlClientProvider>
);
const label = renderHook(useRangeLabel, { wrapper }).result.current;
const at = (y: number, m: number, d: number) => new Date(y, m - 1, d);

describe("useRangeLabel", () => {
  it("names the current and the previous period", () => {
    expect(label("day", 0, getPeriod("day", at(2026, 12, 31)))).toEqual({
      heading: "Dziś",
      sub: "Czwartek, 31 grudnia",
    });
    expect(label("month", -1, getPeriod("month", at(2026, 11, 1)))).toEqual({
      heading: "Zeszły miesiąc",
      sub: "Listopad 2026",
    });
  });

  it("names older periods by themselves", () => {
    expect(label("day", -5, getPeriod("day", at(2026, 12, 26)))).toEqual({
      heading: "Sobota",
      sub: "26 grudnia",
    });
    expect(label("year", -3, getPeriod("year", at(2023, 1, 1)))).toEqual({
      heading: "2023",
      sub: "cały rok",
    });
  });

  it("shortens months when a week spans two", () => {
    expect(label("week", -2, getPeriod("week", at(2026, 12, 2))).sub).toBe(
      "30 lis – 6 gru",
    );
    expect(label("week", -3, getPeriod("week", at(2026, 11, 25))).sub).toBe(
      "23–29 listopada",
    );
    expect(label("week", 0, getPeriod("week", at(2026, 12, 31))).sub).toBe(
      "28 gru – 3 sty",
    );
  });
});
