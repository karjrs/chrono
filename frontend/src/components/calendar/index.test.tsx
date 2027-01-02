import calendar from "@i18n/en/calendar.json";
import common from "@i18n/en/common.json";
import { CATEGORIES_KEY } from "@services/categories/consts";
import { ENTRIES_KEY } from "@services/entries/consts";
import { PLANS_KEY } from "@services/plans/consts";
import { SETTINGS_KEY } from "@services/settings/consts";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { describe, expect, it, vi } from "vitest";
import { Calendar } from ".";
import type { CalendarProps } from "./types";

const onPick = vi.fn();

// March 2026 from Monday 23 February to Sunday 5 April.
const renderCalendar = (props: Partial<CalendarProps> = {}) => {
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY } },
  });
  client.setQueryData(
    [CATEGORIES_KEY],
    ["sleep", "work", "sport"].map((id) => ({ id, name: null })),
  );
  client.setQueryData([SETTINGS_KEY], { weekStart: 1 });
  client.setQueryData(
    [PLANS_KEY],
    [
      {
        category: "sport",
        from: "2026-01-01",
        minutes: 60,
        days: [1, 2, 3, 4, 5, 6, 7],
      },
    ],
  );
  client.setQueryData(
    [ENTRIES_KEY, "2026-02-23", "2026-04-06"],
    [
      {
        id: "1",
        date: "2026-03-10",
        category: "sport",
        name: "Run",
        minutes: 45,
        note: "",
      },
      {
        id: "2",
        date: "2026-03-10",
        category: "work",
        name: "Mail",
        minutes: 120,
        note: "",
      },
      {
        id: "3",
        date: "2026-03-11",
        category: "work",
        name: "Mail",
        minutes: 60,
        note: "",
      },
    ],
  );
  return render(
    <NextIntlClientProvider locale="en" messages={{ calendar, common }}>
      <QueryClientProvider client={client}>
        <Calendar
          level="day"
          selected="2026-03-10"
          today="2026-03-20"
          weekStart={1}
          onPick={onPick}
          {...props}
        />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );
};

describe("Calendar", () => {
  it("names each day with its time and blocks the future", () => {
    renderCalendar();
    expect(
      screen.getByRole("button", {
        name: "Tuesday, March 10, 2 h 45 min",
      }),
    ).toHaveAttribute("aria-pressed", "true");
    expect(
      screen.getByRole("button", { name: "Thursday, March 12, no entries" }),
    ).toBeEnabled();
    expect(
      screen.getByRole("button", { name: "Saturday, March 21" }),
    ).toBeDisabled();
    expect(
      screen.getByRole("button", { name: calendar.next.days }),
    ).toBeDisabled();
  });

  it("shows only the category, with no ring on days without it", () => {
    const { container } = renderCalendar({ category: "sport" });
    expect(
      screen.getByRole("button", {
        name: "Tuesday, March 10, Sport 45 min",
      }),
    ).toBeInTheDocument();
    const day = (name: string) =>
      container.querySelector(`[data-at="${name}"] path`);
    expect(day("2026-03-10")).not.toBeNull();
    expect(day("2026-03-11")).toBeNull();
  });

  it("a month picked on the way goes to its days, then a day ends the choice", async () => {
    renderCalendar();
    await userEvent.click(
      screen.getByRole("button", { name: "March 2026. Pick a month" }),
    );
    await userEvent.click(
      screen.getByRole("button", { name: /^February 2026/ }),
    );
    expect(onPick).toHaveBeenLastCalledWith(
      { scope: "month", from: "2026-02-01" },
      false,
    );
    expect(
      screen.getByText("Close to see all of February 2026."),
    ).toBeInTheDocument();
    await userEvent.click(
      screen.getByRole("button", { name: /^Sunday, February 15/ }),
    );
    expect(onPick).toHaveBeenLastCalledWith(
      { scope: "day", from: "2026-02-15" },
      true,
    );
  });
});
