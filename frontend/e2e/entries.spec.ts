import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entries from "../src/i18n/en/entries.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import today from "../src/i18n/en/today.json";
import { localDay, mockApi } from "./mockApi";

test("steps by day, groups by category, repeats, edits, deletes and restores an entry", async ({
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

  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
  const next = page.getByRole("button", { name: today.range.next.day });
  await expect(next).toBeDisabled();

  await page.getByRole("button", { name: today.range.previous.day }).click();
  await expect(page.getByRole("heading", { name: /^Yesterday/ })).toBeVisible();
  const group = page.getByRole("region", { name: common.categories.sport });
  await expect(group.getByText("Running")).toBeVisible();
  await expect(
    page.getByRole("img", { name: /^Tracked 45 min of 24 h/ }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Options: Running" }).click();
  await page.getByRole("button", { name: entries.menu.repeat }).click();
  await expect(page.getByText("Added to today: Running")).toBeVisible();

  await next.click();
  await expect(page.getByRole("heading", { name: /^Today/ })).toBeVisible();
  await page
    .getByRole("button", {
      name: "Edit entry: Running, 45 min, category Sport",
    })
    .click();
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
    page.getByRole("button", { name: /^Edit entry: Running, 30 min/ }),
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

  await nav.getByRole("link", { name: common.nav.routines }).click();
  await expect(
    page.getByRole("heading", { name: common.nav.routines, exact: true }),
  ).toBeVisible();

  await nav.getByRole("link", { name: common.nav.today }).click();
  await expect(page).toHaveURL(/\/$/);
});

test("shows a night over midnight on both days and edits it whole", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/entries");
  await page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByRole("radio", { name: common.categories.sleep }).click();
  await expect(sheet.getByLabel(entrySheet.form.fromLabel)).toHaveValue(
    "23:00",
  );
  await sheet
    .getByRole("button", { name: entrySheet.form.add, exact: true })
    .click();
  await expect(sheet).toBeHidden();

  const sleep = page.getByRole("region", { name: common.categories.sleep });
  await expect(sleep).toContainText("until 7:00");
  await expect(sleep).toContainText("7 h");

  await page.getByRole("button", { name: today.range.previous.day }).click();
  await expect(sleep).toContainText("from 23:00");
  await expect(sleep).toContainText("1 h");
  await sleep
    .getByRole("button", { name: /^Edit entry: Night sleep, 1 h/ })
    .click();
  await expect(
    page
      .getByRole("dialog", { name: entrySheet.editTitle })
      .getByLabel(entrySheet.form.endDateLabel),
  ).toHaveValue(localDay());
});
