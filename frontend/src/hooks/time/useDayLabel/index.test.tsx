import common from "@i18n/pl/common.json";
import { renderHook } from "@testing-library/react";
import { NextIntlClientProvider } from "next-intl";
import type { ReactNode } from "react";
import { describe, expect, it } from "vitest";
import { useDayLabel } from ".";

const wrapper = ({ children }: { children: ReactNode }) => (
  <NextIntlClientProvider locale="pl" messages={{ common }}>
    {children}
  </NextIntlClientProvider>
);

describe("useDayLabel", () => {
  it("names today and yesterday, otherwise the weekday", () => {
    const { result } = renderHook(() => useDayLabel("2026-12-31"), {
      wrapper,
    });
    expect(result.current("2026-12-31")).toBe("Dziś, 31 grudnia");
    expect(result.current("2026-12-30")).toBe("Wczoraj, 30 grudnia");
    expect(result.current("2026-12-29")).toBe("Wtorek, 29 grudnia");
    expect(result.current("2027-01-01")).toBe("Piątek, 1 stycznia");
  });
});
