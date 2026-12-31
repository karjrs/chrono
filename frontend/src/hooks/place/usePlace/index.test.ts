import { act, renderHook } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { usePlace } from ".";
import { PLACE_KEY } from "./consts";

const geolocation = (ok: boolean) => {
  const getCurrentPosition = vi.fn((done, fail) =>
    ok
      ? done({ coords: { latitude: 54.3523, longitude: 18.6466 } })
      : fail(new Error("denied")),
  );
  vi.stubGlobal("navigator", { geolocation: { getCurrentPosition } });
  return getCurrentPosition;
};

afterEach(() => {
  localStorage.clear();
  vi.unstubAllGlobals();
});

describe("usePlace", () => {
  it("starts in Warsaw and remembers a picked city", () => {
    const { result } = renderHook(() => usePlace());
    expect(result.current.coords).toMatchObject({ lat: 52.23, lon: 21.01 });
    act(() => result.current.setCity("Kraków"));
    expect(result.current.coords).toMatchObject({ lat: 50.06 });
    expect(renderHook(() => usePlace()).result.current.place).toEqual({
      mode: "city",
      city: "Kraków",
    });
  });

  it("uses the phone's position, rounded, and reads it at most once a day", async () => {
    const read = geolocation(true);
    const { result, rerender } = renderHook(() => usePlace());
    await act(async () => {
      expect(await result.current.setDevice(true)).toBe(true);
    });
    expect(result.current.coords).toEqual({ lat: 54.4, lon: 18.6 });
    rerender();
    expect(read).toHaveBeenCalledTimes(1);
    expect(localStorage.getItem(PLACE_KEY)).toContain('"mode":"device"');
  });

  it("stays on the city when the phone refuses", async () => {
    geolocation(false);
    const { result } = renderHook(() => usePlace());
    act(() => result.current.setCity("Gdańsk"));
    await act(async () => {
      expect(await result.current.setDevice(true)).toBe(false);
    });
    expect(result.current.place).toEqual({ mode: "city", city: "Gdańsk" });
  });

  it("asks once a day even when the read keeps failing", () => {
    localStorage.setItem(
      PLACE_KEY,
      JSON.stringify({
        mode: "device",
        city: "Warszawa",
        lat: 54,
        lon: 18,
        day: "2020-01-01",
      }),
    );
    const read = geolocation(false);
    const { rerender } = renderHook(() => usePlace());
    rerender();
    rerender();
    expect(read).toHaveBeenCalledTimes(1);
  });
});
