import errors from "@i18n/en/errors.json";
import today from "@i18n/en/today.json";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TodayStartForm } from ".";

const renderForm = () =>
  render(
    <NextIntlClientProvider locale="en" messages={{ errors, today }}>
      <QueryClientProvider client={new QueryClient()}>
        <TodayStartForm categories={["work"]} />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );

const fill = async () => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText("What are you doing?"), "Reading");
  await user.type(screen.getByLabelText("Category"), "rest");
  await user.click(screen.getByRole("button", { name: "Start" }));
};

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("TodayStartForm", () => {
  it("validates before calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    renderForm();

    await userEvent.click(screen.getByRole("button", { name: "Start" }));

    expect(await screen.findByText("Say what you're doing.")).toBeVisible();
    expect(screen.getByText("Pick a category.")).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("starts a running entry", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ id: "1" }), { status: 201 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    renderForm();

    await fill();

    const [path, init] = fetchMock.mock.calls[0];
    expect(path).toBe("/api/entries");
    expect(JSON.parse(init.body)).toMatchObject({
      activity: "Reading",
      category: "rest",
      endedAt: null,
    });
  });

  it("shows field errors returned by the API", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(
          JSON.stringify({ errors: { category: ["categoryRequired"] } }),
          {
            status: 400,
          },
        ),
      ),
    );
    renderForm();

    await fill();

    expect(await screen.findByText("Pick a category.")).toBeVisible();
  });
});
