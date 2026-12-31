import { expect, type Page, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import errors from "../src/i18n/en/errors.json";
import today from "../src/i18n/en/today.json";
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
    page.getByRole("heading", { name: today.range.now.day }),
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

test("a category card opens its preview", async ({ page }) => {
  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByRole("radio", { name: common.categories.sport }).click();
  await sheet.getByLabel(form.nameLabel).fill("Run");
  await sheet.getByLabel(form.minutes, { exact: true }).fill("30");
  await sheet.getByRole("button", { name: form.add, exact: true }).click();
  await expect(sheet).toBeHidden();

  await page.getByRole("button", { name: /^Sport, 30 min of 1 h/ }).click();
  await expect(
    page.getByRole("heading", { name: common.categories.sport }),
  ).toBeVisible();
  await expect(page.getByText("30 min left to the plan")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Edit: Run/ })).toBeVisible();
  await page.getByRole("button", { name: "Options: Run" }).click();
  await expect(page.getByRole("dialog", { name: "Run" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: common.categories.sport }),
  ).toBeVisible();
  await expect(
    page.getByRole("group", { name: common.categories.sport }),
  ).toBeVisible();

  // The plus adds in the open category.
  await openSheet(page);
  await expect(
    sheet.getByRole("radio", { name: common.categories.sport }),
  ).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();

  // The arrows by the clock step to the next category in the Plan's order.
  await page.getByRole("button", { name: /^Next category: Recovery/ }).click();
  await expect(
    page.getByRole("heading", { name: common.categories.recovery }),
  ).toBeVisible();
  await expect(page.getByText(today.preview.none)).toBeVisible();

  await page.getByRole("button", { name: today.preview.back.day }).click();
  await expect(page.getByRole("button", { name: /^Work, / })).toBeVisible();
});

test("shows validation errors without calling the API", async ({ page }) => {
  await openSheet(page);
  await page.getByRole("button", { name: form.add, exact: true }).click();

  await expect(page.getByText(errors.durationRequired)).toBeVisible();
});
