import { act, renderHook } from "@testing-library/react";
import { afterEach, expect, it, vi } from "vitest";
import { useNow } from ".";

afterEach(() => vi.useRealTimers());

it("is today again at once when the app comes back", () => {
  vi.useFakeTimers({ toFake: ["Date", "setInterval", "clearInterval"] });
  vi.setSystemTime(new Date(2027, 0, 1, 23, 50));
  const { result } = renderHook(() => useNow());

  vi.setSystemTime(new Date(2027, 0, 2, 7, 0));
  act(() => {
    document.dispatchEvent(new Event("visibilitychange"));
  });
  expect(result.current.getDate()).toBe(2);
});
