import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { renderHook, waitFor } from "@testing-library/react";
import type { ReactNode } from "react";
import { describe, expect, it, vi } from "vitest";
import { useSettings } from ".";
import { SETTINGS_KEY } from "./consts";

describe("useSettings", () => {
  it("fills in fields missing from settings saved by an older version", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn(() => new Promise(() => {})),
    );
    const client = new QueryClient();
    client.setQueryData([SETTINGS_KEY], { weekStart: 1 });
    const { result } = renderHook(() => useSettings(), {
      wrapper: ({ children }: { children: ReactNode }) => (
        <QueryClientProvider client={client}>{children}</QueryClientProvider>
      ),
    });

    await waitFor(() =>
      expect(result.current.data).toEqual({
        weekStart: 1,
        hidden: [],
        startDone: true,
        entryType: { sleep: "span" },
        savedAsked: [],
        calendarRings: "categories",
        historyPercent: false,
        timeFormat: "short",
        background: { hills: true, clouds: true, stars: true, glow: true },
        numbers: { show: true, slots: ["plan", "goals", "end"] },
      }),
    );
    vi.unstubAllGlobals();
  });
});
