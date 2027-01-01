import common from "@i18n/en/common.json";
import { renderHook } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it } from "vitest";
import { useDaysText } from ".";

const daysText = renderHook(useDaysText, {
  wrapper: ({ children }) => (
    <NextIntlClientProvider locale="en" messages={{ common }}>
      {children}
    </NextIntlClientProvider>
  ),
}).result.current;

describe("useDaysText", () => {
  it("names every day, a run, a long broken set and a short one", () => {
    expect(daysText([1, 2, 3, 4, 5, 6, 7])).toBe("every day");
    expect(daysText([5, 1, 2, 3, 4])).toBe("Mon–Fri");
    expect(daysText([1, 2, 3, 5, 6, 7])).toBe("6 days a week");
    expect(daysText([2, 4, 6, 7])).toBe("Tue, Thu, Sat, Sun");
    expect(daysText([6, 7])).toBe("Sat, Sun");
  });
});
