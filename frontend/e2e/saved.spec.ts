import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entries from "../src/i18n/en/entries.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import routines from "../src/i18n/en/routines.json";
import today from "../src/i18n/en/today.json";
import { localDay, mockApi } from "./mockApi";

const openSheet = (page: import("@playwright/test").Page) =>
  page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();

test("saves an entry as a routine and adds it from the sheet", async ({
  page,
}) => {
  await mockApi(page, [
    {
      date: localDay(),
      category: "sport",
      name: "Running",
      minutes: 45,
      note: "",
    },
  ]);
  await page.goto("/entries");
  await page.getByRole("button", { name: "Options: Running" }).click();
  await page.getByRole("button", { name: entries.menu.keep }).click();
  await expect(page.getByText("Saved as a routine: Running")).toBeVisible();

  await page.getByRole("button", { name: today.range.previous.day }).click();
  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await expect(sheet.getByText(/^Adding to: /)).toBeVisible();
  await sheet
    .getByRole("button", { name: "Add routine: Running, 45 min" })
    .click();
  await expect(page.getByText(/^Added: Running, 45 min/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Edit entry: Running, 45 min/ }),
  ).toBeVisible();

  // Editing has no switch.
  await page
    .getByRole("button", { name: /^Edit entry: Running, 45 min/ })
    .click();
  await expect(
    page
      .getByRole("dialog", { name: entrySheet.editTitle })
      .getByRole("radio", { name: entrySheet.mode.routines }),
  ).toHaveCount(0);
});

test("keeps what was typed when switching, makes a routine from the list", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/entries");
  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  // No routines yet: the form comes first.
  await sheet.getByLabel(entrySheet.form.nameLabel).fill("Reading");
  await sheet.getByRole("radio", { name: entrySheet.mode.routines }).click();
  await expect(sheet.getByText(entrySheet.routines.emptyTitle)).toBeVisible();
  await sheet.getByRole("radio", { name: entrySheet.mode.other }).click();
  await expect(sheet.getByLabel(entrySheet.form.nameLabel)).toHaveValue(
    "Reading",
  );

  await sheet.getByRole("radio", { name: entrySheet.mode.routines }).click();
  await sheet.getByRole("button", { name: entrySheet.routines.new }).click();
  const routine = page.getByRole("dialog", { name: entrySheet.routineNew });
  await routine.getByRole("radio", { name: common.categories.work }).click();
  await routine.getByLabel(entrySheet.form.nameLabel).fill("Focus");
  await routine.getByLabel(entrySheet.form.hours, { exact: true }).fill("4");
  await routine.getByRole("button", { name: entrySheet.form.add }).click();
  await expect(page.getByText("Saved the routine: Focus")).toBeVisible();
  await expect(
    sheet.getByRole("button", { name: "Add routine: Focus, 4 h" }),
  ).toBeVisible();
});

test("orders, edits and adds routines on their tab", async ({ page }) => {
  await mockApi(
    page,
    [],
    [
      { category: "sleep", name: "Night sleep", minutes: 480 },
      { category: "recovery", name: "Walk", minutes: 45 },
    ],
  );
  await page.goto("/routines");
  const items = page.getByRole("listitem");
  await expect(items.first()).toContainText("Night sleep");
  await page.getByRole("button", { name: "Walk: up" }).click();
  await expect(items.first()).toContainText("Walk");
  await page.reload();
  await expect(items.first()).toContainText("Walk");

  await page.getByRole("button", { name: "Add to today: Walk" }).click();
  await expect(
    page.getByText(routines.added.replace("{name}", "Walk")),
  ).toBeVisible();

  await page.getByRole("button", { name: "Change the routine: Walk" }).click();
  const sheet = page.getByRole("dialog", { name: entrySheet.routineTitle });
  await sheet.getByRole("button", { name: entrySheet.form.delete }).click();
  await expect(page.getByText("Deleted the routine: Walk")).toBeVisible();
  await expect(items).toHaveCount(1);

  await page.goto("/entries");
  await expect(
    page.getByRole("button", { name: /^Edit entry: Walk, 45 min/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: today.range.previous.day }).click();
  await page.getByRole("button", { name: common.emptyDay.fill }).click();
  await expect(page.getByText(common.emptyDay.filled)).toBeVisible();
});

test("makes an automatic routine from tomorrow, marks what it added", async ({
  page,
}) => {
  await mockApi(page, [
    {
      date: localDay(),
      category: "sleep",
      name: "Night sleep",
      minutes: 480,
      note: "",
      savedId: "saved0",
    },
  ]);
  await page.goto("/entries");
  await expect(
    page.getByRole("region", { name: common.categories.sleep }),
  ).toContainText(entries.span.auto);

  await page.goto("/routines");
  await page.getByRole("button", { name: routines.new }).click();
  const sheet = page.getByRole("dialog", { name: entrySheet.routineNew });
  await sheet.getByRole("radio", { name: common.categories.recovery }).click();
  await sheet.getByLabel(entrySheet.form.nameLabel).fill("Walk");
  await sheet.getByLabel(entrySheet.form.minutes, { exact: true }).fill("30");
  await sheet.getByRole("switch", { name: entrySheet.form.autoLabel }).click();
  await sheet.getByRole("button", { name: "Sunday" }).click();
  const posted = page.waitForRequest(
    (request) =>
      request.url().endsWith("/api/saved") && request.method() === "POST",
  );
  await sheet.getByRole("button", { name: entrySheet.form.add }).click();
  expect((await posted).postDataJSON().auto).toEqual({
    days: [1, 2, 3, 4, 5, 6],
    since: localDay(1),
    doneTo: localDay(),
  });
  await expect(page.getByRole("main").getByRole("listitem")).toContainText(
    "Automatically, Mon–Sat",
  );
});

test("asks the third time to keep an entry as a routine, once", async ({
  page,
}) => {
  const reading = (days: number) => ({
    date: localDay(days),
    category: "growth",
    name: "Reading",
    minutes: 30,
    note: "",
  });
  await mockApi(page, [reading(-2), reading(-1)]);
  await page.goto("/entries");
  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByRole("radio", { name: common.categories.growth }).click();
  await sheet.getByLabel(entrySheet.form.nameLabel).fill("reading");
  await sheet.getByLabel(entrySheet.form.minutes, { exact: true }).fill("20");
  await sheet
    .getByRole("button", { name: entrySheet.form.add, exact: true })
    .click();

  await expect(page.getByText(entrySheet.ask.text)).toBeVisible();
  await page.getByRole("button", { name: entrySheet.ask.save }).click();
  await expect(page.getByText("Saved as a routine: reading")).toBeVisible();

  await page.goto("/routines");
  await expect(page.getByRole("listitem")).toContainText("reading");
});
