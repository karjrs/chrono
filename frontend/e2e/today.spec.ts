import { expect, type Page, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import errors from "../src/i18n/en/errors.json";
import header from "../src/i18n/en/header.json";
import today from "../src/i18n/en/today.json";
import todayPl from "../src/i18n/pl/today.json";
import { mockApi } from "./mockApi";

const form = entrySheet.form;

const openSheet = (page: Page) =>
  page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();

test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
});

test("adds an entry from the sheet", async ({ page }) => {
  await expect(
    page.getByRole("heading", { name: today.heading }),
  ).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();

  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByRole("radio", { name: common.categories.growth }).click();
  await sheet.getByLabel(form.nameLabel).fill("Reading");
  await sheet.getByLabel(form.hours, { exact: true }).fill("1");
  await sheet.getByLabel(form.minutes, { exact: true }).fill("10");
  await sheet.getByRole("button", { name: form.add, exact: true }).click();

  await expect(sheet).toBeHidden();
  await expect(page.getByText("Added: Reading, 1 h 10 min")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Growth, 1 h 10 min of 1 h 30 min/ }),
  ).toBeVisible();
});

test("a category card opens the sheet on that category", async ({ page }) => {
  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByLabel(form.minutes, { exact: true }).fill("30");
  await sheet.getByRole("radio", { name: common.categories.sport }).click();
  await sheet.getByRole("button", { name: form.add, exact: true }).click();

  await page.getByRole("button", { name: /^Work, / }).click();
  await expect(
    sheet.getByRole("radio", { name: common.categories.work }),
  ).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
});

test("shows validation errors without calling the API", async ({ page }) => {
  await openSheet(page);
  await page.getByRole("button", { name: form.add, exact: true }).click();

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
