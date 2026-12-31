import { expect, test } from "@playwright/test";
import account from "../src/i18n/en/account.json";
import common from "../src/i18n/en/common.json";
import entries from "../src/i18n/en/entries.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import { localDay, mockApi } from "./mockApi";

test("saves an entry as regular and adds it from the form", async ({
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
  await expect(page.getByText("Saved as regular: Running")).toBeVisible();

  await page.getByRole("button", { name: entries.previous }).click();
  await page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();
  await page
    .getByRole("button", { name: "Add regular entry: Running, 45 min" })
    .click();
  await expect(page.getByText(/^Added: Running, 45 min/)).toBeVisible();
  await expect(
    page.getByRole("button", { name: "Edit: Running, 45 min" }),
  ).toBeVisible();

  // Editing never shows the shortcuts.
  await page.getByRole("button", { name: "Edit: Running, 45 min" }).click();
  await expect(
    page
      .getByRole("dialog", { name: entrySheet.editTitle })
      .getByText(entrySheet.quick.label),
  ).toHaveCount(0);
});

test("fills an empty day and manages regular entries", async ({ page }) => {
  await mockApi(
    page,
    [],
    [
      { category: "sleep", name: "Night sleep", minutes: 480 },
      { category: "recovery", name: "Walk", minutes: 45 },
    ],
  );
  await page.goto("/entries");
  await page.getByRole("button", { name: common.emptyDay.fill }).click();
  await expect(page.getByText(common.emptyDay.filled)).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(2);

  await page.goto("/account");
  await page.getByRole("link", { name: account.rows.saved }).click();
  await page
    .getByRole("button", { name: "Delete regular entry: Walk" })
    .click();
  await expect(page.getByText("Deleted regular entry: Walk")).toBeVisible();
  await expect(page.getByRole("listitem")).toHaveCount(1);
});
