import { expect, type Page, test } from "@playwright/test";
import calendar from "../src/i18n/en/calendar.json";
import common from "../src/i18n/en/common.json";
import entries from "../src/i18n/en/entries.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import today from "../src/i18n/en/today.json";
import { mockApi } from "./mockApi";

const year = new Date().getFullYear();

const openCalendar = (page: Page) =>
  page
    .getByRole("button", { name: /Open the calendar$/ })
    .first()
    .click();

test.beforeEach(async ({ page }) => {
  await mockApi(page);
});

test("a year and a month picked on the way open that month", async ({
  page,
}) => {
  await page.goto("/");
  await openCalendar(page);
  const sheet = page.getByRole("dialog", { name: calendar.name.day });
  await sheet.getByRole("button", { name: /Pick a month$/ }).click();
  await page.getByRole("button", { name: /Pick a year$/ }).click();
  await expect(
    page.getByRole("dialog", { name: calendar.name.year }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: `Year ${year - 1}, no entries` })
    .click();
  await page
    .getByRole("button", { name: `March ${year - 1}, no entries` })
    .click();
  await expect(
    page.getByText(`Close to see all of March ${year - 1}.`),
  ).toBeVisible();
  await page.keyboard.press("Escape");

  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(page.getByRole("heading", { name: /March/ })).toBeVisible();
  await expect(page).toHaveURL(/range=month/);
});

test("a year picked on the way opens the year", async ({ page }) => {
  await page.goto("/");
  await openCalendar(page);
  await page.getByRole("button", { name: /Pick a month$/ }).click();
  await page.getByRole("button", { name: /Pick a year$/ }).click();
  await page
    .getByRole("button", { name: `Year ${year - 1}, no entries` })
    .click();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: today.range.prev.year }),
  ).toBeVisible();
});

test("only browsing with the arrows changes nothing", async ({ page }) => {
  await page.goto("/");
  await openCalendar(page);
  await page.getByRole("button", { name: calendar.previous.days }).click();
  await page.getByRole("button", { name: calendar.previous.days }).click();
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: today.range.now.day }),
  ).toBeVisible();
});

test("a tapped day starts the week, the arrow moves it by 7 days", async ({
  page,
}) => {
  await page.goto("/?range=week");
  await openCalendar(page);
  const sheet = page.getByRole("dialog", { name: calendar.name.week });
  await expect(sheet.getByText(calendar.hint.week)).toBeVisible();
  await sheet.getByRole("button", { name: calendar.previous.days }).click();
  await sheet.getByRole("button", { name: /^\w+, \w+ 15, / }).click();

  await expect(sheet).toBeHidden();
  const heading = page.getByRole("heading", { name: today.range.scopes.week });
  await expect(heading).toContainText(/15\D+21/);
  await page.getByRole("button", { name: today.range.next.week }).click();
  await expect(heading).toContainText(/22\D+28/);

  for (const scope of ["month", "year", "day", "week"])
    await page.getByRole("button", { name: `Show ${scope}` }).click();
  await expect(page).not.toHaveURL(/first=/);
});

test("a month picked in the month view ends there", async ({ page }) => {
  await page.goto("/?range=month");
  await openCalendar(page);
  const sheet = page.getByRole("dialog", { name: calendar.name.month });
  await sheet.getByRole("button", { name: calendar.previous.months }).click();
  await sheet
    .getByRole("button", { name: `July ${year - 1}, no entries` })
    .click();
  await expect(sheet).toBeHidden();
  await expect(page.getByRole("heading", { name: /July/ })).toBeVisible();
});

test("the entry form's day is picked in the same sheet", async ({ page }) => {
  await page.goto("/");
  await page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByRole("radio", { name: common.categories.growth }).click();
  await sheet.getByLabel(entrySheet.form.nameLabel).fill("Reading");
  const day = sheet.getByRole("button", { name: /^Day: / });
  await day.click();

  const picker = page.getByRole("dialog", { name: entrySheet.pickDay });
  await picker.getByRole("button", { name: calendar.previous.days }).click();
  await picker.getByRole("button", { name: /^\w+, \w+ 20, / }).click();
  await expect(day).toContainText("20");
  await expect(sheet.getByLabel(entrySheet.form.nameLabel)).toHaveValue(
    "Reading",
  );

  await day.click();
  await picker.getByRole("button", { name: /Pick a month$/ }).click();
  await picker.getByRole("button", { name: /^January / }).click();
  await page.keyboard.press("Escape");
  await expect(day).toContainText("20");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).toBeHidden();
});

test("the Plan picks a future day, the History does not", async ({ page }) => {
  await page.goto("/plan");
  await openCalendar(page);
  await page.getByRole("button", { name: calendar.next.days }).click();
  await page
    .getByRole("button", { name: /^\w+, \w+ 10$/ })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeHidden();
  await expect(
    page.getByRole("heading", { name: /Open the calendar$/ }),
  ).toContainText("10");

  await page.goto("/entries");
  await page.getByRole("button", { name: entries.calendar }).click();
  await expect(
    page.getByRole("button", { name: calendar.next.days }),
  ).toBeDisabled();
});
