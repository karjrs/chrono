import common from "@i18n/en/common.json";
import errors from "@i18n/en/errors.json";
import today from "@i18n/en/today.json";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { TodayEntryForm } from ".";

const { entryForm } = today;

const renderForm = () =>
  render(
    <NextIntlClientProvider locale="en" messages={{ common, errors, today }}>
      <QueryClientProvider client={new QueryClient()}>
        <TodayEntryForm date="2026-01-01" category="sleep" onSaved={onSaved} />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );

const onSaved = vi.fn();

const add = () =>
  userEvent.click(screen.getByRole("button", { name: entryForm.add }));

afterEach(() => {
  vi.unstubAllGlobals();
});

describe("TodayEntryForm", () => {
  it("validates before calling the API", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    renderForm();

    await add();

    expect(await screen.findByText(errors.nameRequired)).toBeVisible();
    expect(screen.getByText(errors.durationRequired)).toBeVisible();

    await userEvent.type(screen.getByLabelText(entryForm.nameLabel), "Nap");
    await userEvent.type(screen.getByLabelText(entryForm.hours), "24");
    await userEvent.type(screen.getByLabelText(entryForm.minutes), "1");
    await add();

    expect(await screen.findByText(errors.durationTooLong)).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("sends the total minutes for the given day", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(
        new Response(JSON.stringify({ id: "1" }), { status: 201 }),
      );
    vi.stubGlobal("fetch", fetchMock);
    renderForm();

    await userEvent.click(
      screen.getByRole("radio", { name: common.categories.growth }),
    );
    await userEvent.type(screen.getByLabelText(entryForm.nameLabel), "Reading");
    await userEvent.type(screen.getByLabelText(entryForm.hours), "1");
    await userEvent.type(screen.getByLabelText(entryForm.minutes), "10");
    await add();

    const [path, init] = fetchMock.mock.calls[0];
    expect(path).toBe("/api/entries");
    expect(JSON.parse(init.body)).toEqual({
      date: "2026-01-01",
      category: "growth",
      name: "Reading",
      minutes: 70,
      note: "",
    });
    expect(onSaved).toHaveBeenCalledWith({ id: "1" });
  });

  it("shows field errors returned by the API", async () => {
    vi.stubGlobal(
      "fetch",
      vi
        .fn()
        .mockResolvedValue(
          new Response(
            JSON.stringify({ errors: { minutes: ["durationTooLong"] } }),
            { status: 400 },
          ),
        ),
    );
    renderForm();

    await userEvent.type(screen.getByLabelText(entryForm.nameLabel), "Nap");
    await userEvent.type(screen.getByLabelText(entryForm.minutes), "20");
    await add();

    expect(await screen.findByText(errors.durationTooLong)).toBeVisible();
  });
});
