import { expect, type Page, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import errors from "../src/i18n/en/errors.json";
import header from "../src/i18n/en/header.json";
import today from "../src/i18n/en/today.json";
import todayPl from "../src/i18n/pl/today.json";

type Entry = {
  id: string;
  date: string;
  category: string;
  name: string;
  minutes: number;
  note: string;
};

const settings = {
  order: ["sleep", "work", "growth", "sport", "recovery", "chores"],
  planMinutes: {
    sleep: 480,
    work: 480,
    growth: 90,
    sport: 60,
    recovery: 90,
    chores: 90,
  },
  daysPerWeek: {
    sleep: 7,
    work: 5,
    growth: 5,
    sport: 4,
    recovery: 7,
    chores: 7,
  },
  weekStart: 1,
};

// In-memory stand-in for the backend, so the spec needs no database.
const mockEntriesApi = async (page: Page) => {
  await page.route("**/api/settings", (route) =>
    route.fulfill({ json: settings }),
  );
  let entries: Entry[] = [];
  let nextId = 1;

  await page.route("**/api/entries**", async (route) => {
    const request = route.request();
    const id = new URL(request.url()).pathname.split("/")[3];

    switch (request.method()) {
      case "GET":
        return route.fulfill({ json: entries });
      case "POST": {
        const entry = { id: String(nextId++), ...request.postDataJSON() };
        entries.push(entry);
        return route.fulfill({ status: 201, json: entry });
      }
      case "PATCH": {
        entries = entries.map((entry) =>
          entry.id === id ? { ...entry, ...request.postDataJSON() } : entry,
        );
        return route.fulfill({
          json: entries.find((entry) => entry.id === id),
        });
      }
      case "DELETE":
        entries = entries.filter((entry) => entry.id !== id);
        return route.fulfill({ status: 204 });
    }
  });
};

test.beforeEach(async ({ page }) => {
  await mockEntriesApi(page);
  await page.goto("/");
});

const openSheet = (page: Page) =>
  page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();

test("adds an entry from the sheet and deletes it", async ({ page }) => {
  const form = today.entryForm;
  await expect(
    page.getByRole("heading", { name: today.heading }),
  ).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();

  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: today.sheet.title });
  await sheet.getByRole("radio", { name: common.categories.growth }).click();
  await sheet.getByLabel(form.nameLabel).fill("Reading");
  await sheet.getByLabel(form.hours, { exact: true }).fill("1");
  await sheet.getByLabel(form.minutes, { exact: true }).fill("10");
  await sheet.getByRole("button", { name: form.add, exact: true }).click();

  await expect(sheet).toBeHidden();
  await expect(page.getByText("Added: Reading, 1 h 10 min")).toBeVisible();
  await expect(page.getByRole("main").getByRole("listitem")).toContainText(
    "Reading",
  );
  await expect(
    page.getByRole("button", { name: /^Growth, 1 h 10 min of 1 h 30 min/ }),
  ).toBeVisible();

  await page
    .getByRole("button", { name: today.edit.replace("{name}", "Reading") })
    .click();
  const edit = page.getByRole("dialog", { name: today.sheet.editTitle });
  await edit.getByLabel(form.hours, { exact: true }).fill("");
  await edit.getByLabel(form.minutes, { exact: true }).fill("45");
  await edit.getByRole("button", { name: form.save }).click();
  await expect(edit).toBeHidden();
  await expect(page.getByText("Saved: Reading, 45 min")).toBeVisible();

  await page
    .getByRole("button", { name: today.delete.replace("{name}", "Reading") })
    .click();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
});

test("a category card opens the sheet on that category", async ({ page }) => {
  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: today.sheet.title });
  await sheet.getByLabel(today.entryForm.nameLabel).fill("Run");
  await sheet.getByLabel(today.entryForm.minutes, { exact: true }).fill("30");
  await sheet.getByRole("radio", { name: common.categories.sport }).click();
  await sheet
    .getByRole("button", { name: today.entryForm.add, exact: true })
    .click();

  await page.getByRole("button", { name: /^Work, / }).click();
  await expect(
    sheet.getByRole("radio", { name: common.categories.work }),
  ).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
});

test("shows validation errors without calling the API", async ({ page }) => {
  await openSheet(page);
  await page
    .getByRole("button", { name: today.entryForm.add, exact: true })
    .click();

  await expect(page.getByText(errors.durationRequired)).toBeVisible();
});

test("switches language and theme", async ({ page }) => {
  await page.getByRole("button", { name: header.language.switchToPl }).click();
  await expect(
    page.getByRole("heading", { name: todayPl.heading }),
  ).toBeVisible();

  await expect(page.locator("html")).not.toHaveClass(/dark/);
  await page.getByRole("button", { name: "Włącz ciemny motyw" }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);
});
