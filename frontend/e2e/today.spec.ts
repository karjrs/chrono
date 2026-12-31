import { expect, type Page, test } from "@playwright/test";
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

// In-memory stand-in for the backend, so the spec needs no database.
const mockEntriesApi = async (page: Page) => {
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

test("adds and deletes an entry", async ({ page }) => {
  const form = today.entryForm;
  await expect(
    page.getByRole("heading", { name: today.heading }),
  ).toBeVisible();
  await expect(page.getByText(today.empty)).toBeVisible();

  await page.getByLabel(form.nameLabel).fill("Reading");
  await page.getByLabel(form.hours, { exact: true }).fill("1");
  await page.getByLabel(form.minutes, { exact: true }).fill("10");
  await page.getByRole("button", { name: form.add }).click();

  await expect(page.getByRole("listitem")).toContainText("Reading");
  await expect(page.getByRole("listitem")).toContainText("1 h 10 min");
  await expect(page.getByLabel(form.nameLabel)).toHaveValue("");

  await page
    .getByRole("button", { name: today.delete.replace("{name}", "Reading") })
    .click();
  await expect(page.getByText(today.empty)).toBeVisible();
});

test("shows validation errors without calling the API", async ({ page }) => {
  await page.getByRole("button", { name: today.entryForm.add }).click();

  await expect(page.getByText(errors.nameRequired)).toBeVisible();
  await expect(page.getByText(errors.durationRequired)).toBeVisible();
  await expect(page.getByText(today.empty)).toBeVisible();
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
