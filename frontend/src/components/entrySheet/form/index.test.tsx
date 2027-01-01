import common from "@i18n/en/common.json";
import entrySheet from "@i18n/en/entrySheet.json";
import errors from "@i18n/en/errors.json";
import { CATEGORIES_KEY } from "@services/categories/consts";
import { ENTRIES_KEY } from "@services/entries/consts";
import { setEntryMutationDefaults } from "@services/entries/defaults";
import type { Entry } from "@services/entries/types";
import { setSavedMutationDefaults } from "@services/saved/defaults";
import type { Saved } from "@services/saved/types";
import type { Settings } from "@services/settings/types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { NextIntlClientProvider } from "next-intl";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntrySheetForm } from ".";

const entryForm = entrySheet.form;
const onSaved = vi.fn();
const onDelete = vi.fn();
const onRoutine = vi.fn();

const renderForm = (
  entry?: Entry,
  hidden?: Entry["category"][],
  routine?: Saved | "new",
  entryType?: Settings["entryType"],
) =>
  render(
    <NextIntlClientProvider
      locale="en"
      messages={{ common, errors, entrySheet }}
    >
      <QueryClientProvider client={makeClient()}>
        <EntrySheetForm
          date="2026-01-01"
          category="sleep"
          hidden={hidden}
          entryType={entryType}
          entry={entry}
          routine={routine}
          onRoutine={onRoutine}
          onSaved={onSaved}
          onDelete={onDelete}
        />
      </QueryClientProvider>
    </NextIntlClientProvider>,
  );

const makeClient = () => {
  // Categories and the recent names stay as set here: fetch is stubbed for
  // the saved entry only.
  const client = new QueryClient({
    defaultOptions: { queries: { staleTime: Number.POSITIVE_INFINITY } },
  });
  setEntryMutationDefaults(client);
  setSavedMutationDefaults(client);
  client.setQueryData(
    [CATEGORIES_KEY],
    ["sleep", "work", "growth", "sport", "recovery", "chores"].map((id) => ({
      id,
      name: null,
    })),
  );
  const today = toLocalDate();
  client.setQueryData([ENTRIES_KEY, shiftDay(today, -29), today], []);
  return client;
};

const stubFetch = (body: object = { id: "1" }, status = 200) => {
  const fetchMock = vi
    .fn()
    .mockImplementation(async (_url: string, init?: RequestInit) =>
      // The refetch after a save reads the recent names again.
      init?.method
        ? new Response(JSON.stringify(body), { status })
        : new Response("[]"),
    );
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

  it("adds an entry on another day, untitled when the name is empty", async () => {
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
      name: entryForm.noName,
      minutes: 70,
      note: "Evening",
    });
    expect(onSaved).toHaveBeenCalledWith({ id: "1" }, "added");
  });

  it("asks a from–to category for its hours and saves it on its end day", async () => {
    const fetchMock = stubFetch({ id: "1" }, 201);
    renderForm(undefined, undefined, undefined, { sleep: "span" });

    expect(screen.getByLabelText(entryForm.fromLabel)).toHaveValue("23:00");
    expect(screen.getByLabelText(entryForm.toLabel)).toHaveValue("07:00");
    expect(screen.getByText("8 h")).toBeVisible();
    expect(screen.getByText("Wednesday 1 h, Thursday 7 h")).toBeVisible();
    expect(screen.getByLabelText(entryForm.endDateLabel)).toBeVisible();

    const to = screen.getByLabelText(entryForm.toLabel);
    await userEvent.clear(to);
    await userEvent.type(to, "23:00");
    await click(entryForm.add);
    expect(await screen.findByText(errors.spanInvalid)).toBeVisible();
    expect(fetchMock).not.toHaveBeenCalled();

    await userEvent.clear(to);
    await userEvent.type(to, "06:30");
    await click(entryForm.add);
    expect(sent(fetchMock)).toMatchObject({
      date: "2026-01-01",
      category: "sleep",
      from: 1380,
      to: 390,
      minutes: 450,
    });

    // Another category asks for the duration.
    await userEvent.click(
      screen.getByRole("radio", { name: common.categories.work }),
    );
    expect(
      screen.getByLabelText(entryForm.hours, { exact: true }),
    ).toBeVisible();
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

  it("leaves hidden categories out, unless the edited entry has one", async () => {
    const { unmount } = renderForm(undefined, ["sleep", "sport"]);
    expect(
      screen.queryByRole("radio", { name: common.categories.sport }),
    ).toBeNull();
    // The sheet asked for sleep, which is hidden: the first visible one is picked.
    expect(
      screen.getByRole("radio", { name: common.categories.work }),
    ).toBeChecked();
    unmount();

    renderForm({ ...entry, category: "sport" }, ["sport"]);
    expect(
      screen.getByRole("radio", { name: common.categories.sport }),
    ).toBeChecked();
  });

  it("hands the entry over on delete, without asking", async () => {
    const fetchMock = vi.fn();
    vi.stubGlobal("fetch", fetchMock);
    renderForm(entry);

    await click(entryForm.delete);

    expect(onDelete).toHaveBeenCalledWith(entry);
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("shows field errors returned by the API", async () => {
    stubFetch({ errors: { minutes: ["durationTooLong"] } }, 400);
    renderForm();

    await type(entryForm.minutes, "20");
    await click(entryForm.add);

    expect(await screen.findByText(errors.durationTooLong)).toBeVisible();
  });

  it("stays open with what was typed when saving fails", async () => {
    stubFetch({ error: "unexpected" }, 500);
    renderForm();

    await userEvent.clear(name());
    await userEvent.type(name(), "Nap");
    await type(entryForm.minutes, "20");
    await click(entryForm.add);

    expect(await screen.findByRole("alert")).toHaveTextContent(
      entryForm.saveFailed,
    );
    expect(name()).toHaveValue("Nap");
    expect(onSaved).not.toHaveBeenCalled();
  });

  it("saves a routine, without a day and a note", async () => {
    const fetchMock = stubFetch({ id: "s1" }, 201);
    renderForm(undefined, undefined, "new");
    expect(screen.queryByLabelText(entryForm.dateLabel)).toBeNull();
    expect(
      screen.queryByRole("button", { name: entryForm.addNote }),
    ).toBeNull();

    await type(entryForm.hours, "1");
    await click(entryForm.add);

    expect(fetchMock.mock.calls[0][0]).toBe("/api/saved");
    expect(sent(fetchMock)).toEqual({
      id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      category: "sleep",
      name: "Night sleep",
      minutes: 60,
      from: null,
      to: null,
      auto: null,
    });
    expect(onRoutine).toHaveBeenCalledWith("Night sleep", "added");
  });

  it("edits and deletes a routine", async () => {
    const fetchMock = stubFetch({}, 204);
    const walk: Saved = {
      id: "s1",
      category: "recovery",
      name: "Walk",
      minutes: 45,
      position: 0,
      createdAt: "",
    };
    renderForm(undefined, undefined, walk);
    expect(name()).toHaveValue("Walk");

    await click(entryForm.delete);
    expect(fetchMock.mock.calls[0]).toEqual([
      "/api/saved/s1",
      expect.objectContaining({ method: "DELETE" }),
    ]);
    expect(onRoutine).toHaveBeenCalledWith("Walk", "deleted");
  });
});
