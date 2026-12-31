import { expect, type Page, test } from "@playwright/test";
import header from "../src/i18n/en/header.json";
import today from "../src/i18n/en/today.json";
import todayPl from "../src/i18n/pl/today.json";

type Entry = {
  id: string;
  activity: string;
  category: string;
  startedAt: string;
  endedAt: string | null;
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

test("starts, stops and deletes a timer", async ({ page }) => {
  await expect(
    page.getByRole("heading", { name: today.heading }),
  ).toBeVisible();
  await expect(page.getByText(today.empty)).toBeVisible();

  await page.getByLabel(today.startForm.activityLabel).fill("Reading");
  await page.getByLabel(today.startForm.categoryLabel).fill("rest");
  await page.getByRole("button", { name: today.startForm.start }).click();

  const stop = page.getByRole("button", { name: today.timer.stop });
  await expect(stop).toBeVisible();
  await stop.click();

  await expect(
    page.getByRole("button", { name: today.startForm.start }),
  ).toBeVisible();
  await expect(page.getByRole("listitem")).toContainText("Reading");

  await page
    .getByRole("button", {
      name: today.delete.replace("{activity}", "Reading"),
    })
    .click();
  await expect(page.getByText(today.empty)).toBeVisible();
});

test("shows validation errors without calling the API", async ({ page }) => {
  await page.getByRole("button", { name: today.startForm.start }).click();

  await expect(page.getByText("Say what you're doing.")).toBeVisible();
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
