import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entries from "../src/i18n/en/entries.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import { localDay, mockApi } from "./mockApi";

test("steps by week, picks a day, repeats, edits, deletes and restores an entry", async ({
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
    page.getByRole("heading", { name: common.nav.entries }),
  ).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
  await expect(page.getByRole("button", { name: entries.next })).toBeDisabled();

  await page.getByRole("button", { name: entries.previous }).click();
  await expect(page.getByRole("button", { name: entries.next })).toBeEnabled();
  await page.getByRole("button", { name: entries.next }).click();
  await expect(page.getByText(/^Today, /)).toBeVisible();

  // Yesterday can be in the previous week, so it is opened by its address.
  await page.goto(`/entries?day=${localDay(-1)}`);
  await expect(page.getByText(/^Yesterday, /)).toBeVisible();
  await expect(page.getByText("45 min of 24 h")).toBeVisible();
  await page.getByRole("button", { name: "Options: Running" }).click();
  await page.getByRole("button", { name: entries.menu.repeat }).click();
  await expect(page.getByText("Added to today: Running")).toBeVisible();

  await page.goto("/entries");
  await page.getByRole("button", { name: /^Today, / }).click();
  await page.getByRole("button", { name: "Edit: Running, 45 min" }).click();
  const sheet = page.getByRole("dialog", { name: entrySheet.editTitle });
  await sheet.getByLabel(entrySheet.form.minutes, { exact: true }).fill("30");
  await sheet.getByRole("button", { name: entrySheet.form.save }).click();
  await expect(page.getByText("Saved: Running, 30 min")).toBeVisible();

  await page.getByRole("button", { name: "Options: Running" }).click();
  await page.getByRole("button", { name: entries.menu.delete }).click();
  await expect(page.getByText("Deleted: Running")).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();

  await page.getByRole("button", { name: entrySheet.undo }).click();
  await expect(page.getByText("Restored: Running")).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Edit: Running, 30 min" }),
  ).toBeVisible();
});

test("the bottom menu switches between the screens", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  const nav = page.getByRole("navigation");

  await nav.getByRole("link", { name: common.nav.entries }).click();
  await expect(page).toHaveURL(/\/entries$/);
  await expect(
    nav.getByRole("link", { name: common.nav.entries }),
  ).toHaveAttribute("aria-current", "page");

  await nav.getByRole("link", { name: common.nav.people }).click();
  await expect(
    page.getByRole("heading", { name: common.nav.people, exact: true }),
  ).toBeVisible();

  await nav.getByRole("link", { name: common.nav.today }).click();
  await expect(page).toHaveURL(/\/$/);
});
