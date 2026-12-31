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
  await page.getByRole("link", { name: header.settings }).click();
  await expect(
    page.getByRole("heading", { name: account.heading }),
  ).toBeVisible();
  await page.getByRole("link", { name: account.rows.look }).click();

  await page.getByRole("radio", { name: account.theme.dark }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.getByRole("radio", { name: "Polski" }).click();
  await expect(
    page.getByRole("heading", { name: accountPl.rows.look }),
  ).toBeVisible();
});

test("changes days a week, seen on the Plan screen", async ({ page }) => {
  await mockApi(page);
  await page.goto("/account");
  await page.getByRole("link", { name: account.rows.categories }).click();

  const sport = common.categories.sport;
  await page
    .getByRole("button", {
      name: account.categories.more.replace("{name}", sport),
    })
    .click();
  await expect(
    page.getByRole("listitem").filter({ hasText: sport }),
  ).toContainText("5 days");

  await page.goto("/plan");
  await expect(
    page.getByRole("listitem").filter({ hasText: sport }),
  ).toContainText("5 days a week");
});

test("hides a category from the Plan and the form", async ({ page }) => {
  await mockApi(page);
  await page.goto("/account/categories");
  const sport = common.categories.sport;
  const hide = page.getByRole("button", {
    name: account.categories.hideLabel.replace("{name}", sport),
  });
  await hide.click();
  await expect(
    page.getByRole("button", {
      name: account.categories.showLabel.replace("{name}", sport),
    }),
  ).toHaveAttribute("aria-pressed", "true");

  await page.goto("/plan");
  await expect(page.getByRole("listitem")).toHaveCount(5);
  await page.getByRole("button", { name: common.nav.add }).click();
  await expect(page.getByRole("radio", { name: sport })).toHaveCount(0);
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
  await page.goto("/account/data");
  const download = page.waitForEvent("download");
  await page.getByRole("button", { name: account.data.export }).click();
  const csv = await readFile((await (await download).path()) ?? "", "utf8");

  expect(csv.startsWith("\uFEFF")).toBe(true);
  expect(csv).toContain('"Work","Raport ""Q4"", część 2","90"');
});

test("counts the sun times for a city or the phone's place", async ({
  page,
  context,
}) => {
  await mockApi(page);
  await page.goto("/account/look");
  const sun = page.getByText(/^Today the sun rises at/);
  const warsaw = await sun.textContent();

  await page.getByLabel(account.sun.city).selectOption("Szczecin");
  await expect(sun).not.toHaveText(warsaw ?? "");

  await context.grantPermissions(["geolocation"]);
  await context.setGeolocation({ latitude: 54.35, longitude: 18.65 });
  const toggle = page.getByRole("switch", { name: account.sun.device });
  await toggle.click();
  await expect(toggle).toBeChecked();
  await expect(page.getByLabel(account.sun.city)).toHaveCount(0);

  // Kept on the phone, also after a reload.
  await page.reload();
  await expect(toggle).toBeChecked();
});

test("tells about a new version only in the settings", async ({ page }) => {
  await mockApi(page);
  await page.route("**/version.json", (route) =>
    route.fulfill({ json: { version: "999.0.0" } }),
  );
  await page.goto("/account");
  await expect(page.getByText(account.update.text)).toBeVisible();
  await expect(
    page.getByRole("button", { name: account.update.refresh }),
  ).toBeVisible();
});
