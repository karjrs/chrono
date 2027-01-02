import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { act, fireEvent, render, screen } from "@testing-library/react";
import { arcPoint } from "@utils/helpers/arc";
import { BIG } from "@utils/helpers/arc/consts";
import { Briefcase, Moon, Sun } from "lucide-react";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ClockBig } from ".";

const onPick = vi.fn();
const onSwipe = vi.fn();

// Sleep 8 h, then Work 5 h 40 min, of a 24 h day.
const renderClock = () =>
  render(
    <NextIntlClientProvider locale="en">
      <QueryClientProvider client={new QueryClient()}>
        <div onPointerUp={onSwipe}>
          <ClockBig
            categories={["sleep", "work"]}
            minutes={[480, 340]}
            cap={1440}
            total={820}
            sub="of 24 h"
            label="Tracked"
            icon={Sun}
            parts={[
              { name: "Sleep", icon: Moon, minutes: 480 },
              { name: "Work", icon: Briefcase, minutes: 340 },
            ]}
            onPick={onPick}
          />
        </div>
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );

// The clock is 350 units wide and jsdom boxes have no size, so units are px.
const onWork = () => {
  const [x, y] = arcPoint(BIG, (480 + 170) / 1440)
    .split(" ")
    .map(Number);
  return { clientX: x, clientY: y, pointerId: 1 };
};

afterEach(() => {
  vi.useRealTimers();
  vi.clearAllMocks();
});

describe("ClockBig", () => {
  it("opens the category of a tapped arc", () => {
    renderClock();
    const clock = screen.getByRole("img").parentElement as HTMLElement;
    fireEvent.pointerDown(clock, onWork());
    fireEvent.pointerUp(clock, onWork());
    expect(onPick).toHaveBeenCalledWith("work");
  });

  it("does nothing on the empty part of the clock", () => {
    renderClock();
    const clock = screen.getByRole("img").parentElement as HTMLElement;
    const [x, y] = arcPoint(BIG, 0.9).split(" ").map(Number);
    fireEvent.pointerDown(clock, { clientX: x, clientY: y });
    fireEvent.pointerUp(clock, { clientX: x, clientY: y });
    expect(onPick).not.toHaveBeenCalled();
  });

  it("shows a held arc's time and name, then the sum again, without a swipe", () => {
    vi.useFakeTimers();
    renderClock();
    const clock = screen.getByRole("img").parentElement as HTMLElement;
    fireEvent.pointerDown(clock, onWork());
    act(() => vi.advanceTimersByTime(250));
    expect(screen.getByText("Work")).toBeInTheDocument();
    // The value glides there in 0.5 s.
    act(() => vi.advanceTimersByTime(600));
    expect(clock).toHaveTextContent("5h40m");
    fireEvent.pointerUp(clock, onWork());
    expect(onPick).not.toHaveBeenCalled();
    expect(onSwipe).not.toHaveBeenCalled();
    expect(screen.getByText("of 24 h")).toBeInTheDocument();
    act(() => vi.advanceTimersByTime(600));
    expect(clock).toHaveTextContent("13h40m");
  });

  it("moving before 250 ms is a swipe, not a hold", () => {
    vi.useFakeTimers();
    renderClock();
    const clock = screen.getByRole("img").parentElement as HTMLElement;
    fireEvent.pointerDown(clock, onWork());
    fireEvent.pointerMove(clock, {
      ...onWork(),
      clientX: onWork().clientX + 40,
    });
    act(() => vi.advanceTimersByTime(300));
    expect(screen.queryByText("Work")).not.toBeInTheDocument();
    fireEvent.pointerUp(clock, onWork());
    expect(onPick).not.toHaveBeenCalled();
    expect(onSwipe).toHaveBeenCalledOnce();
  });
});
