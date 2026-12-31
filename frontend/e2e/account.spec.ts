import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import account from "../src/i18n/en/account.json";
import common from "../src/i18n/en/common.json";
import header from "../src/i18n/en/header.json";
import accountPl from "../src/i18n/pl/account.json";
import { localDay, mockApi } from "./mockApi";

test("opens from the header, switches theme and language", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await page.getByRole("link", { name: header.account }).click();
  await expect(
    page.getByRole("heading", { name: account.heading }),
  ).toBeVisible();

  await page.getByRole("radio", { name: account.theme.dark }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.getByRole("radio", { name: "Polski" }).click();
  await expect(
    page.getByRole("heading", { name: accountPl.heading }),
  ).toBeVisible();
});

test("changes days a week, seen on the Plan screen", async ({ page }) => {
  await mockApi(page);
  await page.goto("/account");
  await page.getByRole("link", { name: account.daysLink }).click();

  const sport = common.categories.sport;
  await page
    .getByRole("button", { name: account.days.more.replace("{name}", sport) })
    .click();
  await expect(
    page.getByRole("listitem").filter({ hasText: sport }),
  ).toContainText("5 days");

  await page.goto("/plan");
  await expect(
    page.getByRole("listitem").filter({ hasText: sport }),
  ).toContainText("5 days a week");
});

test("exports entries as CSV", async ({ page }) => {
  await mockApi(page, [
    {
      date: localDay(),
      category: "work",
      name: 'Raport "Q4", część 2',
      minutes: 90,
      note: "",
    },
  ]);
  await page.goto("/account");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: account.export }).click();
  const csv = await readFile((await (await download).path()) ?? "", "utf8");

  expect(csv.startsWith("\uFEFF")).toBe(true);
  expect(csv).toContain('"Work","Raport ""Q4"", część 2","90"');
});
