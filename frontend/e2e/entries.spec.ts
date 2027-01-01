import { expect, type Page, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entries from "../src/i18n/en/entries.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import today from "../src/i18n/en/today.json";
import { localDay, mockApi, setLength } from "./mockApi";

const entry = (
  days: number,
  category: string,
  name: string,
  minutes: number,
  note = "",
) => ({
  date: localDay(days),
  category,
  name,
  minutes,
  note,
});
const day = (page: Page, name: RegExp) => page.getByRole("region", { name });

test("lists the days newest first, repeats, edits, deletes and restores", async ({
  page,
}) => {
  await mockApi(page, [entry(-1, "sport", "Running", 45)]);
  await page.goto("/entries");

  await expect(day(page, /^Today/)).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
  const yesterday = day(page, /^Yesterday/);
  await expect(yesterday).toContainText("Running");
  await yesterday.getByRole("button", { name: "Options: Running" }).click();
  await page.getByRole("button", { name: entries.menu.repeat }).click();
  await expect(page.getByText("Added to today: Running")).toBeVisible();

  const todays = day(page, /^Today/);
  await todays
    .getByRole("button", { name: "Edit entry: Running, 45 min" })
    .click();
  const sheet = page.getByRole("dialog", { name: entrySheet.editTitle });
  await setLength(page, 0, -1);
  await sheet.getByRole("button", { name: entrySheet.form.save }).click();
  await expect(page.getByText("Saved: Running, 30 min")).toBeVisible();

  await todays.getByRole("button", { name: "Options: Running" }).click();
  await page.getByRole("button", { name: entries.menu.delete }).click();
  await expect(page.getByText("Deleted: Running")).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();

  await page.getByRole("button", { name: entrySheet.undo }).click();
  await expect(page.getByText("Restored: Running")).toBeVisible();
  await expect(
    todays.getByRole("button", { name: "Edit entry: Running, 30 min" }),
  ).toBeVisible();
  await expect(page.getByText(entries.end)).toBeVisible();
});

test("the bottom menu switches between the screens", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  const nav = page.getByRole("navigation");
  await expect(nav.getByRole("link")).toHaveText([
    common.nav.today,
    common.nav.plan,
    common.nav.entries,
    common.nav.routines,
  ]);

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
  await sheet
    .getByRole("button", { name: entrySheet.form.add, exact: true })
    .click();
  await expect(sheet).toBeHidden();

  await expect(day(page, /^Today/)).toContainText("until 7:00");
  await expect(day(page, /^Today/)).toContainText("7 h");
  const yesterday = day(page, /^Yesterday/);
  await expect(yesterday).toContainText("from 23:00");
  await yesterday
    .getByRole("button", { name: /^Edit entry: Night sleep, 1 h/ })
    .click();
  await expect(
    page
      .getByRole("dialog", { name: entrySheet.editTitle })
      .getByLabel(entrySheet.form.endDateLabel),
  ).toContainText(common.days.today);
});

test("searches without Polish letters, filters by category and sums it up", async ({
  page,
}) => {
  await mockApi(page, [
    entry(0, "sport", "Running", 45),
    entry(-1, "work", "Książka", 60, "Rozdział 3"),
    entry(-2, "sport", "Gym", 30),
  ]);
  await page.goto("/entries");
  const search = page.getByRole("searchbox", { name: entries.search.label });

  await search.fill("ksiazka");
  await expect(page.getByText("Książka")).toBeVisible();
  await expect(page.getByText("Running")).toBeHidden();
  await search.fill("basen");
  await expect(page.getByText("No entries “basen”")).toBeVisible();
  await page.getByRole("button", { name: entries.none.showAll }).click();
  await expect(search).toHaveValue("");
  await expect(page.getByText("Running")).toBeVisible();

  await page
    .getByRole("button", { name: common.categories.sport, exact: true })
    .click();
  await expect(page.getByText("Książka")).toBeHidden();
  const card = page.getByRole("button", { name: /^Sport: 1 h 15 min/ });
  await expect(card).toContainText("2 entries, last today");
  await card.click();
  await expect(
    page.getByRole("button", { name: /Show the value$/ }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("button", { name: /Show the value$/ }),
  ).toBeVisible();

  await page.getByRole("button", { name: entries.filter.clear }).click();
  await expect(page.getByText("Książka")).toBeVisible();
});

test("a day header opens the Overview and the arrow comes back to the filter", async ({
  page,
}) => {
  await mockApi(page, [entry(-1, "sport", "Running", 45)]);
  await page.goto("/entries?cat=sport");
  await page
    .getByRole("button", {
      name: /^Yesterday, .*Show the day in the Overview$/,
    })
    .click();
  await expect(
    page.getByRole("heading", { name: today.range.prev.day }),
  ).toBeVisible();

  await page.getByRole("button", { name: "Back: history" }).click();
  await expect(page).toHaveURL(/\/entries\?cat=sport/);
  await expect(
    page.getByRole("button", {
      name: `Remove from the filter: ${common.categories.sport}`,
    }),
  ).toBeVisible();
});

test("opened from a category preview, the History has it picked", async ({
  page,
}) => {
  await mockApi(page, [entry(0, "sport", "Running", 45)]);
  await page.goto("/?range=day&offset=0&cat=sport");
  const history = page
    .getByRole("navigation")
    .getByRole("link", { name: common.nav.entries });
  await history.click();
  await expect(
    page.getByRole("button", {
      name: `Remove from the filter: ${common.categories.sport}`,
    }),
  ).toBeVisible();
  // The plus adds to the one picked; the tab on the History clears it.
  await expect(history).toHaveAttribute("href", "/entries");
});

test("the arrow back to the History keeps its place down the list", async ({
  page,
}) => {
  await mockApi(
    page,
    Array.from({ length: 20 }, (_, i) => entry(-i, "sport", `Run ${i}`, 30)),
  );
  await page.goto("/entries");
  const far = page.getByRole("button", { name: "Edit entry: Run 16, 30 min" });
  // The older days come in while scrolling.
  await expect(async () => {
    await page.mouse.wheel(0, 1500);
    await expect(far).toBeVisible({ timeout: 300 });
  }).toPass();
  await far.scrollIntoViewIfNeeded();
  await expect(far).toBeInViewport();
  await page
    .getByRole("region")
    .filter({ has: far })
    .getByRole("button", { name: /Show the day in the Overview$/ })
    .click();
  await expect(page).toHaveURL(/\/\?/);

  await page.getByRole("button", { name: "Back: history" }).click();
  await expect(page).toHaveURL(/\/entries$/);
  await expect(far).toBeInViewport();

  await page
    .getByRole("navigation")
    .getByRole("link", { name: common.nav.today })
    .click();
  await expect(page).toHaveURL(/\/$/);
  await page
    .getByRole("navigation")
    .getByRole("link", { name: common.nav.entries })
    .click();
  await expect(page).toHaveURL(/\/entries$/);
  await expect(page.getByText("Run 0")).toBeInViewport();
});

test("on a 320 px screen the card fits", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await mockApi(page, [entry(0, "sport", "Running", 45)]);
  await page.goto("/entries?cat=sport");
  const card = page.getByRole("button", { name: /^Sport: 45 min/ });
  await expect(card).toBeVisible();
  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - window.innerWidth,
  );
  expect(overflow).toBe(0);
});
