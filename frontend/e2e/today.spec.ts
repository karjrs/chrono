import { expect, type Page, test } from "@playwright/test";
import category from "../src/i18n/en/category.json";
import common from "../src/i18n/en/common.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import errors from "../src/i18n/en/errors.json";
import today from "../src/i18n/en/today.json";
import { localDay, mockApi, setLength } from "./mockApi";

const form = entrySheet.form;

const openSheet = (page: Page) =>
  page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();

test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
});

test("adds an entry from the sheet", async ({ page }) => {
  await expect(
    page.getByRole("heading", { name: today.range.now.day }),
  ).toBeVisible();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();

  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  // Recovery is planned every day, so this holds on a weekend too.
  await sheet.getByRole("radio", { name: common.categories.recovery }).click();
  await sheet.getByLabel(form.nameLabel).fill("Reading");
  await setLength(page, 1, 1);
  await sheet.getByRole("button", { name: form.add, exact: true }).click();

  await expect(sheet).toBeHidden();
  await expect(page.getByText("Added: Reading, 1h 15m")).toBeVisible();
  await expect(
    page.getByRole("button", { name: /^Recovery, 1 h 15 min of 1 h 30 min/ }),
  ).toBeVisible();
});

test("a category card opens its preview", async ({ page }) => {
  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByRole("radio", { name: common.categories.sport }).click();
  await sheet.getByLabel(form.nameLabel).fill("Run");
  await setLength(page, 0, 2);
  await sheet.getByRole("button", { name: form.add, exact: true }).click();
  await expect(sheet).toBeHidden();

  await page.getByRole("button", { name: /^Sport, 30 min of 1 h/ }).click();
  await expect(
    page.getByRole("heading", { name: common.categories.sport }),
  ).toBeVisible();
  await expect(page.getByText("30m more to the plan")).toBeVisible();
  await expect(page.getByRole("button", { name: /^Edit: Run/ })).toBeVisible();
  await page.getByRole("button", { name: "Options: Run" }).click();
  await expect(page.getByRole("dialog", { name: "Run" })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(
    page.getByRole("heading", { name: common.categories.sport }),
  ).toBeVisible();

  // The plus adds in the open category.
  await openSheet(page);
  await expect(
    sheet.getByRole("radio", { name: common.categories.sport }),
  ).toBeChecked();
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();

  // The keyboard's next category button steps in the Plan's order.
  await page.getByRole("button", { name: /^Next category: Recovery/ }).focus();
  await page.keyboard.press("Enter");
  await expect(
    page.getByRole("heading", { name: common.categories.recovery }),
  ).toBeVisible();
  await expect(page.getByText(today.preview.none)).toBeVisible();

  await page.getByRole("button", { name: today.preview.back.day }).click();
  await expect(page.getByRole("button", { name: /^Sleep, / })).toBeVisible();
});

test("shows validation errors without calling the API", async ({ page }) => {
  await openSheet(page);
  await page.getByRole("radio", { name: common.categories.work }).click();
  await page.getByRole("button", { name: form.add, exact: true }).click();

  await expect(page.getByText(errors.durationRequired)).toBeVisible();
});

test("the header arrow goes back to the previous tab", async ({ page }) => {
  const nav = page.getByRole("navigation", { name: common.nav.label });
  await nav.getByRole("link", { name: common.nav.plan }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await nav.getByRole("link", { name: common.nav.entries }).click();
  await expect(page).toHaveURL(/\/entries$/);

  await page.getByRole("button", { name: "Back: plan" }).click();
  await expect(page).toHaveURL(/\/plan$/);
  await page.getByRole("button", { name: "Back: overview" }).click();
  await expect(page).toHaveURL(/\/$/);
  await expect(page.getByRole("button", { name: /^Back:/ })).toHaveCount(0);
});

test("leaves out the card of a category without a plan that day", async ({
  page,
}) => {
  const weekday = ((new Date().getDay() + 6) % 7) + 1;
  const others = [1, 2, 3, 4, 5, 6, 7].filter((day) => day !== weekday);
  await page.route("**/api/plans", (route) =>
    route.fulfill({
      json: ["sleep", "work", "growth", "sport", "recovery", "chores"].map(
        (category) => ({
          category,
          from: "2000-01-01",
          minutes: 60,
          days: category === "work" ? others : [weekday],
        }),
      ),
    }),
  );
  await page.reload();
  await openSheet(page);
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByRole("radio", { name: common.categories.growth }).click();
  await setLength(page, 0, 1);
  await sheet.getByRole("button", { name: form.add, exact: true }).click();

  await expect(
    page.getByText(today.unplanned.replace("{names}", common.categories.work)),
  ).toBeVisible();
  await expect(
    page.getByRole("button", {
      name: new RegExp(`^${common.categories.work},`),
    }),
  ).toHaveCount(0);
});

test("switches the category views and keeps the last one", async ({ page }) => {
  await mockApi(page, [
    {
      date: localDay(),
      category: "sport",
      name: "Run",
      minutes: 30,
      note: "",
    },
  ]);
  await page.goto("/");
  const next = (heading: string) =>
    page.getByRole("button", {
      name: today.views.next.replace("{heading}", heading),
    });
  await expect(
    page.getByRole("button", { name: /^Sport, 30 min of 1 h, priority/ }),
  ).toBeVisible();

  await next(today.views.cards).click();
  await expect(
    page.getByRole("heading", { name: today.views.progress }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: "Sport, 30 min of 1 h. Show details" })
    .click();
  await expect(
    page.getByRole("heading", { name: common.categories.sport }),
  ).toBeVisible();
  await page.getByRole("button", { name: today.preview.back.day }).click();

  await next(today.views.progress).click();
  await expect(
    page.getByRole("button", {
      name: `Sport, ${today.preview.chart.day}: 30 min in total. Show details`,
    }),
  ).toBeVisible();
  await page.reload();
  await expect(
    page.getByRole("heading", { name: today.preview.chart.day }),
  ).toBeVisible();
});

test("the preview's views, zones and edit", async ({ page }) => {
  await mockApi(page, [
    {
      date: localDay(),
      category: "sport",
      name: "Run",
      minutes: 30,
      note: "",
    },
  ]);
  await page.goto("/?cat=sport");
  const heading = (name: string) => page.getByRole("heading", { name });
  await expect(heading(today.preview.entries)).toBeVisible();

  await page
    .getByRole("button", {
      name: today.views.next.replace("{heading}", today.preview.entries),
    })
    .click();
  await expect(heading(today.preview.chart.day)).toBeVisible();

  // A swipe over the data changes the view, over the name the category.
  const swipe = async (target: import("@playwright/test").Locator) => {
    const box = await target.boundingBox();
    if (!box) throw new Error("no target");
    const y = box.y + box.height / 2;
    await page.mouse.move(box.x + box.width - 20, y);
    await page.mouse.down();
    await page.mouse.move(box.x + 20, y, { steps: 5 });
    await page.mouse.up();
  };
  await swipe(page.locator('[data-zone="view"]'));
  await expect(heading(today.preview.summary)).toBeVisible();
  await swipe(heading(common.categories.sport));
  await expect(heading(common.categories.recovery)).toBeVisible();

  // Only the row at the bottom edits the category; its name is plain text.
  await heading(common.categories.recovery).click();
  await expect(page.getByRole("dialog")).toHaveCount(0);
  await page.getByRole("button", { name: category.edit }).click();
  await expect(page.getByRole("dialog", { name: category.edit })).toBeVisible();
});

test("a year preview maps its days, and leaves the maps for the chart", async ({
  page,
}) => {
  await mockApi(page, [
    { date: localDay(), category: "sport", name: "Run", minutes: 30, note: "" },
  ]);
  await page.goto("/?range=year&cat=sport");
  const heading = (name: string) => page.getByRole("heading", { name });
  const nextView = (name: string) =>
    page
      .getByRole("button", {
        name: today.views.next.replace("{heading}", name),
      })
      .click();
  const year = new Date().getFullYear();
  const map = page.getByRole("img", {
    name: `Sport, ${year}: 1 day with an entry`,
  });

  await nextView(today.preview.top);
  await expect(heading(today.preview.map.months)).toBeVisible();
  await expect(map).toBeVisible();
  await nextView(today.preview.map.months);
  await expect(heading(today.preview.map.dial)).toBeVisible();
  await expect(map).toBeVisible();

  await page.getByRole("button", { name: "Show day" }).click();
  await expect(heading(today.preview.chart.day)).toBeVisible();
  for (const scope of ["week", "month", "year"]) {
    await page.getByRole("button", { name: `Show ${scope}` }).click();
  }
  await expect(heading(today.preview.chart.year)).toBeVisible();
});

test("the add sheet in a preview lists only its routines", async ({ page }) => {
  await mockApi(
    page,
    [],
    [
      { category: "sport", name: "Gym", minutes: 60 },
      { category: "work", name: "Focus", minutes: 240 },
    ],
  );
  await page.goto("/?cat=sport");
  await page.getByRole("button", { name: common.nav.add }).click();
  const sheet = page.getByRole("dialog");
  await expect(
    sheet.getByRole("button", { name: /^Add routine: Gym/ }),
  ).toBeVisible();
  await expect(
    sheet.getByRole("button", { name: /^Add routine: Focus/ }),
  ).toHaveCount(0);
  await expect(
    sheet.getByRole("button", { name: /^Add routine: Gym/ }),
  ).toHaveText("Gym1h");
  await expect(
    sheet.getByRole("radiogroup", { name: entrySheet.mode.label }),
  ).toHaveAttribute("style", /--pick: var\(--cat-sport\)/);
});

test("an unfinished entry comes back until it is added or cleared", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/");
  const add = page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add });
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  const name = sheet.getByLabel(form.nameLabel);

  await add.click();
  await page.keyboard.press("Escape");
  await add.click();
  await expect(sheet.getByRole("status")).toHaveCount(0);

  await sheet.getByRole("radio", { name: common.categories.sport }).click();
  await name.fill("Swim");
  await page.keyboard.press("Escape");
  await expect(sheet).toBeHidden();
  await page.reload();
  await add.click();
  await expect(sheet.getByRole("status")).toHaveText(entrySheet.draft);
  await expect(name).toHaveValue("Swim");

  await sheet.getByRole("button", { name: entrySheet.clearDraft }).click();
  await expect(sheet.getByRole("status")).toHaveCount(0);
  await expect(name).not.toHaveValue("Swim");

  await sheet.getByRole("radio", { name: common.categories.sport }).click();
  await name.fill("Walk");
  await setLength(page, 0, 1);
  await sheet.getByRole("button", { name: form.add, exact: true }).click();
  await expect(sheet).toBeHidden();
  await add.click();
  await expect(sheet.getByRole("status")).toHaveCount(0);
});

test("at 320 px every bottom nav label fits its tab", async ({ page }) => {
  await page.setViewportSize({ width: 320, height: 700 });
  const tabs = page.getByRole("navigation").getByRole("link");
  await expect(tabs).toHaveCount(4);
  for (const tab of await tabs.all()) {
    expect(await tab.evaluate((el) => el.scrollWidth <= el.clientWidth)).toBe(
      true,
    );
  }
});
