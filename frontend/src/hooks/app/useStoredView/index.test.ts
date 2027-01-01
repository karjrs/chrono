import { act, renderHook } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { useStoredView } from ".";

describe("useStoredView", () => {
  beforeEach(() => localStorage.clear());

  it("cycles the views and remembers the last one", () => {
    const { result } = renderHook(() => useStoredView("view", 3));
    expect(result.current[0]).toBe(0);
    act(() => result.current[1]());
    act(() => result.current[1]());
    expect(result.current[0]).toBe(2);
    act(() => result.current[1]());
    expect(result.current[0]).toBe(0);
    act(() => result.current[1](-1));
    act(() => result.current[1](-1));
    expect(result.current[0]).toBe(1);
    act(() => result.current[1]());
    expect(renderHook(() => useStoredView("view", 3)).result.current[0]).toBe(
      2,
    );
  });

  it("ignores a stored value that is not a view", () => {
    localStorage.setItem("view", "7");
    expect(renderHook(() => useStoredView("view", 3)).result.current[0]).toBe(
      0,
    );
  });
});
