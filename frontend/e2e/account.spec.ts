import { readFile } from "node:fs/promises";
import { expect, test } from "@playwright/test";
import account from "../src/i18n/en/account.json";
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

test("the dynamic theme explains itself in a bubble", async ({ page }) => {
  await mockApi(page);
  await page.goto("/account/look");
  const help = page.getByRole("button", {
    name: account.theme.tipLabel.replace("{name}", account.theme.dynamic),
  });
  await help.click();
  await expect(page.getByRole("tooltip")).toContainText("Light by day");
  await help.click();
  await expect(page.getByRole("tooltip")).toBeHidden();
  await help.click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("tooltip")).toBeHidden();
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
  expect(csv).toContain('"Work";"Raport ""Q4"", część 2";"90"');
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

test("the dynamic theme is dark after sunset, light at noon", async ({
  page,
}) => {
  await page.clock.setFixedTime(new Date(2027, 0, 15, 22, 0));
  await mockApi(page);
  await page.goto("/account/look");
  await page.getByRole("radio", { name: account.theme.dynamic }).click();
  await expect(page.locator("html")).toHaveClass(/dark/);

  await page.clock.setFixedTime(new Date(2027, 0, 15, 12, 0));
  await page.reload();
  await expect(page.locator("html")).toHaveClass(/dynamic/);
  await expect(page.locator("html")).not.toHaveClass(/dark/);
});

test("the time format changes every duration at once", async ({ page }) => {
  await mockApi(page, [
    { date: localDay(), category: "sport", name: "Run", minutes: 90, note: "" },
  ]);
  await page.goto("/entries");
  const today = page.getByRole("region", { name: /^Today/ });
  await expect(today).toContainText("1h 30m");

  await page.goto("/account/look");
  await page.getByRole("radio", { name: account.timeFormat.decimal }).click();
  await page.goto("/entries");
  await expect(today).toContainText("1.5\u00a0h");
  // A screen reader still hears the full units.
  await expect(
    today.getByRole("button", { name: /^Edit entry: Run, 1.5 h/ }),
  ).toBeVisible();
});

test("each background part turns off on its own, on every landscape", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/account/look");
  await page
    .getByRole("switch", { name: account.background.hills.label })
    .click();
  const sky = (name: string) =>
    page
      .locator("main")
      .evaluate((main, part) => main.style.getPropertyValue(part), name);

  for (const url of ["/", "/?cat=work", "/plan"]) {
    await page.goto(url);
    await expect.poll(() => sky("--sky-hill-front")).toBe("transparent");
    await expect.poll(() => sky("--sky-ridge-far")).toBe("transparent");
    expect(await sky("--sky-cloud")).not.toBe("transparent");
  }
});

test("a number picked for a place swaps with the one already there", async ({
  page,
}) => {
  // The numbers stand under the clock of a day with entries only.
  await mockApi(page, [
    { date: localDay(), category: "sport", name: "Run", minutes: 30, note: "" },
  ]);
  await page.goto("/account/look");
  const names = account.numbers.names;
  await page.getByRole("button", { name: /^Number on the left/ }).click();
  await page
    .getByRole("dialog")
    .getByRole("radio", { name: new RegExp(`^${names.end.name}`) })
    .click();
  await expect(
    page.getByRole("button", {
      name: `${account.numbers.places.left}: ${names.end.name}. Change`,
    }),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: `${account.numbers.places.right}: ${names.plan.name}. Change`,
    }),
  ).toBeVisible();

  await page.goto("/");
  await expect(page.getByRole("definition").first()).toBeVisible();
  await page.goto("/account/look");
  await page.getByRole("switch", { name: account.numbers.show }).click();
  await page.goto("/");
  await expect(page.getByRole("heading", { name: "Today" })).toBeVisible();
  await expect(page.getByRole("definition")).toHaveCount(0);
});
