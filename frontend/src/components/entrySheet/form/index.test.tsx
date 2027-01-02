import common from "@i18n/en/common.json";
import entrySheet from "@i18n/en/entrySheet.json";
import errors from "@i18n/en/errors.json";
import { CATEGORIES_KEY } from "@services/categories/consts";
import { ENTRIES_KEY } from "@services/entries/consts";
import { setEntryMutationDefaults } from "@services/entries/defaults";
import type { Entry } from "@services/entries/types";
import { setSavedMutationDefaults } from "@services/saved/defaults";
import type { Saved } from "@services/saved/types";
import { SETTINGS_KEY } from "@services/settings/consts";
import type { Settings } from "@services/settings/types";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { shiftDay, toLocalDate } from "@utils/helpers/localDate";
import { NextIntlClientProvider } from "next-intl";
import { useState } from "react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { EntrySheetForm } from ".";
import type { EntryPick, EntrySheetFormProps } from "./types";

const entryForm = entrySheet.form;
const time = common.timePicker;
const onSaved = vi.fn();
const onDelete = vi.fn();
const onRoutine = vi.fn();

const renderForm = (
  entry?: Entry,
  hidden?: Entry["category"][],
  routine?: Saved | "new",
  entryType?: Settings["entryType"],
  date = "2026-01-01",
) =>
  render(
    <NextIntlClientProvider
      locale="en"
      messages={{ common, errors, entrySheet }}
    >
      <QueryClientProvider client={makeClient()}>
        <Picking
          date={date}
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

// The sheet holds what is picked in place of the form.
const Picking = (props: Omit<EntrySheetFormProps, "picking" | "onPicking">) => {
  const [picking, setPicking] = useState<EntryPick>();
  return <EntrySheetForm {...props} picking={picking} onPicking={setPicking} />;
};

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
  client.setQueryData([SETTINGS_KEY], { timeFormat: "short" });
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
const lengthField = () => screen.getByRole("button", { name: /^How long:/ });
const turn = async (wheel: string, by: number) => {
  screen.getByRole("spinbutton", { name: wheel }).focus();
  await userEvent.keyboard(by > 0 ? `{ArrowUp>${by}/}` : `{ArrowDown>${-by}/}`);
};
// Turns the wheels from where they stand, by hours and quarters, then Done.
const setLength = async (hours: number, quarters = 0) => {
  await userEvent.click(lengthField());
  if (hours) await turn(time.hours, hours);
  if (quarters) await turn(time.minutes, quarters);
  await click(time.done);
};
const click = (name: string) =>
  userEvent.click(screen.getByRole("button", { name }));

afterEach(() => {
  vi.unstubAllGlobals();
  vi.clearAllMocks();
});

describe("EntrySheetForm", () => {
  it("validates the duration before calling the API", async () => {
    const fetchMock = stubFetch();
    renderForm();

    expect(lengthField()).toHaveTextContent(time.pickLength);
    await click(entryForm.add);
    expect(await screen.findByText(errors.durationRequired)).toBeVisible();
    expect(lengthField()).toHaveFocus();

    await userEvent.click(lengthField());
    expect(screen.getByRole("button", { name: time.done })).toBeDisabled();
    await turn(time.hours, 25);
    expect(
      screen.getByRole("spinbutton", { name: time.hours }),
    ).toHaveAttribute("aria-valuenow", "0");
    await turn(time.hours, -1);
    await click(time.done);
    expect(lengthField()).toHaveTextContent("24h");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("swaps an empty or suggested name with the category, never a typed one", async () => {
    renderForm();
    const pick = (category: keyof typeof common.categories) =>
      userEvent.click(
        screen.getByRole("radio", { name: common.categories[category] }),
      );
    expect(name()).toHaveValue("Night sleep");

    await pick("work");
    expect(name()).toHaveValue("Focus");
    await click("Email");
    await pick("sport");
    expect(name()).toHaveValue("Running");

    await userEvent.clear(name());
    await pick("growth");
    expect(name()).toHaveValue("Course");

    await userEvent.clear(name());
    await userEvent.type(name(), "Piano");
    await pick("work");
    expect(name()).toHaveValue("Piano");
  });

  it("adds an entry on another day, untitled when the name is empty", async () => {
    const fetchMock = stubFetch({ id: "1" }, 201);
    renderForm(undefined, undefined, undefined, undefined, "2025-12-30");

    await userEvent.click(
      screen.getByRole("radio", { name: common.categories.growth }),
    );
    await userEvent.clear(name());
    await setLength(1, 1);
    await click(entryForm.addNote);
    await userEvent.keyboard("Evening");
    await click(entryForm.add);

    expect(fetchMock.mock.calls[0][0]).toBe("/api/entries");
    expect(sent(fetchMock)).toEqual({
      id: expect.stringMatching(/^[0-9a-f-]{36}$/),
      date: "2025-12-30",
      category: "growth",
      name: entryForm.noName,
      minutes: 75,
      note: "Evening",
    });
    expect(onSaved).toHaveBeenCalledWith({ id: "1" }, "added");
  });

  it("asks a from–to category for its hours and saves it on its end day", async () => {
    const fetchMock = stubFetch({ id: "1" }, 201);
    renderForm(undefined, undefined, undefined, { sleep: "span" });

    const hours = screen.getByRole("button", { name: /^Hours: from 23:00/ });
    expect(hours).toHaveTextContent("23:00–7:00");
    expect(hours).toHaveTextContent("8h");
    expect(screen.getByText("Wednesday 1h, Thursday 7h")).toBeVisible();
    expect(screen.getByLabelText(entryForm.endDateLabel)).toBeVisible();

    await userEvent.click(hours);
    expect(
      screen.getByRole("spinbutton", { name: "Start, hour" }),
    ).toHaveFocus();
    expect(screen.getByText("Wednesday")).toBeVisible();
    await turn("End, hour", -1);
    await turn("End, minutes", 2);
    expect(screen.getByText("7h 30m")).toBeVisible();
    await click(time.done);
    expect(screen.getByText("Wednesday 1h, Thursday 6h 30m")).toBeVisible();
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
    expect(lengthField()).toBeVisible();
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
    expect(lengthField()).toHaveTextContent("1h 30m");
    await setLength(-1, 1);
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

    await setLength(0, 1);
    await click(entryForm.add);

    expect(await screen.findByText(errors.durationTooLong)).toBeVisible();
  });

  it("stays open with what was typed when saving fails", async () => {
    stubFetch({ error: "unexpected" }, 500);
    renderForm();

    await userEvent.clear(name());
    await userEvent.type(name(), "Nap");
    await setLength(0, 1);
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

    await setLength(1);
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
