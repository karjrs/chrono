import { expect, test } from "@playwright/test";
import account from "../src/i18n/en/account.json";
import { localDay, mockApi } from "./mockApi";

const report = {
  date: localDay(),
  category: "work",
  name: "Report",
  minutes: 90,
  note: "",
};

test("saves a backup, deletes all entries and loads the backup", async ({
  page,
}) => {
  await mockApi(page, [report]);
  await page.goto("/account/data");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: account.data.backup }).click();
  const file = (await (await download).path()) ?? "";

  await page.getByRole("button", { name: account.data.wipe }).click();
  await expect(
    page.getByRole("alertdialog", { name: account.data.wipeTitle }),
  ).toBeVisible();
  await page.getByRole("button", { name: account.data.delete }).click();
  await expect(page.getByText(account.data.wiped)).toBeVisible();
  await page.goto("/entries");
  await expect(page.getByText("Report")).toHaveCount(0);

  await page.goto("/account/data");
  await page.getByLabel(account.data.restore).setInputFiles(file);
  await expect(
    page.getByText(/^The backup from .* has 1 entry\./),
  ).toBeVisible();
  await page.getByRole("button", { name: account.data.replace }).click();
  await expect(page.getByText("Backup loaded: 1 entry")).toBeVisible();
  await page.goto("/entries");
  await expect(page.getByText("Report")).toBeVisible();
});

test("refuses a file that is not a backup", async ({ page }) => {
  await mockApi(page);
  await page.goto("/account/data");
  await page.getByLabel(account.data.restore).setInputFiles({
    name: "notes.json",
    mimeType: "application/json",
    buffer: Buffer.from('{"hello": 1}'),
  });
  await expect(page.getByText(account.data.bad)).toBeVisible();
  await expect(page.getByRole("alertdialog")).toHaveCount(0);
});
