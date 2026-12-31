import common from "@i18n/en/common.json";
import entrySheet from "@i18n/en/entrySheet.json";
import errors from "@i18n/en/errors.json";
import { setEntryMutationDefaults } from "@services/entries/defaults";
import type { Entry } from "@services/entries/types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntrySheetForm } from ".";

const entryForm = entrySheet.form;
const onSaved = vi.fn();
const onDeleted = vi.fn();

const renderForm = (entry?: Entry) =>
  render(
    <NextIntlClientProvider
      locale="en"
      messages={{ common, errors, entrySheet }}
    >
      <QueryClientProvider client={makeClient()}>
        <EntrySheetForm
          date="2026-01-01"
          category="sleep"
          entry={entry}
          onSaved={onSaved}
          onDeleted={onDeleted}
        />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );

const makeClient = () => {
  const client = new QueryClient();
  setEntryMutationDefaults(client);
  return client;
};

const stubFetch = (body: object = { id: "1" }, status = 200) => {
  const fetchMock = vi
    .fn()
    .mockResolvedValue(new Response(JSON.stringify(body), { status }));
  vi.stubGlobal("fetch", fetchMock);
  return fetchMock;
};
const sent = (fetchMock: ReturnType<typeof vi.fn>) =>
  JSON.parse(fetchMock.mock.calls[0][1].body);

const name = () => screen.getByLabelText(entryForm.nameLabel);
const type = (label: string, text: string) =>
  userEvent.type(screen.getByLabelText(label, { exact: true }), text);
const click = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("EntrySheetForm", () => {
  it("validates the duration and day before calling the API", async () => {
    const fetchMock = stubFetch();
    renderForm();

    await click(entryForm.add);
    expect(await screen.findByText(errors.durationRequired)).toBeVisible();

    await type(entryForm.hours, "24");
    await type(entryForm.minutes, "1");
    await userEvent.clear(screen.getByLabelText(entryForm.dateLabel));
    await type(entryForm.dateLabel, "2099-01-01");
    await click(entryForm.add);

    expect(await screen.findByText(errors.durationTooLong)).toBeVisible();
    expect(screen.getByText(errors.dateInFuture)).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("suggests names and swaps them with the category until one is typed", async () => {
    renderForm();
    expect(name()).toHaveValue("Night sleep");

    await userEvent.click(
      screen.getByRole("radio", { name: common.categories.sport }),
    );
    expect(name()).toHaveValue("Running");
    await click("Gym");
    expect(name()).toHaveValue("Gym");

    await userEvent.click(
      screen.getByRole("radio", { name: common.categories.work }),
    );
    expect(name()).toHaveValue("Gym");
  });

  it("adds an entry on another day, named after the category when empty", async () => {
    const fetchMock = stubFetch({ id: "1" }, 201);
    renderForm();

    await userEvent.click(
      screen.getByRole("radio", { name: common.categories.growth }),
    );
    await userEvent.clear(name());
    await type(entryForm.hours, "1");
    await type(entryForm.minutes, "10");
    await userEvent.clear(screen.getByLabelText(entryForm.dateLabel));
    await type(entryForm.dateLabel, "2025-12-30");
    await click(entryForm.addNote);
    await userEvent.keyboard("Evening");
    await click(entryForm.add);

    expect(fetchMock.mock.calls[0][0]).toBe("/api/entries");
    expect(sent(fetchMock)).toEqual({
      id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      date: "2025-12-30",
      category: "growth",
      name: "Growth",
      minutes: 70,
      note: "Evening",
    });
    expect(onSaved).toHaveBeenCalledWith({ id: "1" }, "added");
  });

  const entry: Entry = {
    id: "e1",
    date: "2026-01-01",
    category: "work",
    name: "Meetings",
    minutes: 90,
    note: "Weekly",
    createdAt: "",
    updatedAt: "",
  };

  it("edits an entry", async () => {
    const fetchMock = stubFetch({ ...entry, minutes: 45 });
    renderForm(entry);

    expect(name()).toHaveValue("Meetings");
    expect(screen.getByLabelText(entryForm.noteLabel)).toHaveValue("Weekly");
    await userEvent.clear(
      screen.getByLabelText(entryForm.hours, { exact: true }),
    );
    await userEvent.clear(
      screen.getByLabelText(entryForm.minutes, { exact: true }),
    );
    await type(entryForm.minutes, "45");
    await click(entryForm.save);

    expect(fetchMock.mock.calls[0][0]).toBe("/api/entries/e1");
    expect(fetchMock.mock.calls[0][1].method).toBe("PATCH");
    expect(sent(fetchMock)).toMatchObject({ minutes: 45, name: "Meetings" });
    expect(onSaved).toHaveBeenCalledWith({ ...entry, minutes: 45 }, "saved");
  });

  it("deletes an entry only after confirming", async () => {
    const fetchMock = vi
      .fn()
      .mockResolvedValue(new Response(null, { status: 204 }));
    vi.stubGlobal("fetch", fetchMock);
    renderForm(entry);

    await click(entryForm.delete);
    expect(screen.getByText(entryForm.deleteTitle)).toBeVisible();
    await click(entryForm.cancel);
    expect(fetchMock).not.toHaveBeenCalled();

    await click(entryForm.delete);
    await userEvent.click(
      within(screen.getByRole("alertdialog")).getByRole("button", {
        name: entryForm.delete,
      }),
    );

    expect(fetchMock.mock.calls[0][0]).toBe("/api/entries/e1");
    expect(fetchMock.mock.calls[0][1].method).toBe("DELETE");
    expect(onDeleted).toHaveBeenCalledWith(entry);
  });

  it("shows field errors returned by the API", async () => {
    stubFetch({ errors: { minutes: ["durationTooLong"] } }, 400);
    renderForm();

    await type(entryForm.minutes, "20");
    await click(entryForm.add);

    expect(await screen.findByText(errors.durationTooLong)).toBeVisible();
  });
});
