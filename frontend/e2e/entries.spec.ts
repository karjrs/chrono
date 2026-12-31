import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entries from "../src/i18n/en/entries.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import { localDay, mockApi } from "./mockApi";

test("goes back a day, repeats, edits and deletes an entry", async ({
  page,
}) => {
  await mockApi(page, [
    {
      date: localDay(-1),
      category: "sport",
      name: "Running",
      minutes: 45,
      note: "",
    },
  ]);
  await page.goto("/entries");

  await expect(
    page.getByRole("heading", { name: entries.heading }),
  ).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
  await expect(page.getByRole("button", { name: entries.next })).toBeDisabled();

  await page.getByRole("button", { name: entries.previous }).click();
  await expect(page.getByText(/^Yesterday, /)).toBeVisible();
  await page.getByRole("button", { name: "Options: Running" }).click();
  await page.getByRole("button", { name: entries.menu.repeat }).click();
  await expect(page.getByText("Added to today: Running")).toBeVisible();

  await page.getByRole("button", { name: entries.next }).click();
  await page.getByRole("button", { name: "Edit: Running, 45 min" }).click();
  const sheet = page.getByRole("dialog", { name: entrySheet.editTitle });
  await sheet.getByLabel(entrySheet.form.minutes, { exact: true }).fill("30");
  await sheet.getByRole("button", { name: entrySheet.form.save }).click();
  await expect(page.getByText("Saved: Running, 30 min")).toBeVisible();

  await page.getByRole("button", { name: "Options: Running" }).click();
  await page.getByRole("button", { name: entries.menu.delete }).click();
  await page
    .getByRole("alertdialog")
    .getByRole("button", { name: entrySheet.form.delete })
    .click();
  await expect(page.getByText("Deleted: Running")).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
});

test("the bottom menu switches between Today and Entries", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  const nav = page.getByRole("navigation");

  await nav.getByRole("link", { name: common.nav.entries }).click();
  await expect(page).toHaveURL(/\/entries$/);
  await expect(
    nav.getByRole("link", { name: common.nav.entries }),
  ).toHaveAttribute("aria-current", "page");

  await nav.getByRole("link", { name: common.nav.today }).click();
  await expect(page).toHaveURL(/\/$/);
});
