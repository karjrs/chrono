import { expect, type Page, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import plan from "../src/i18n/en/plan.json";
import { arcPoint } from "../src/utils/helpers/arc";
import { BIG } from "../src/utils/helpers/arc/consts";
import { localDay, mockApi } from "./mockApi";

const sheet = plan.sheet;
const label = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce(
    (text, [key, value]) => text.replace(`{${key}}`, value),
    template,
  );
const sport = common.categories.sport;
const work = common.categories.work;
const openRow = (page: Page, name: string) =>
  page
    .getByRole("button", { name: new RegExp(`^${name}, .*Set the plan`) })
    .click();

test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await page.goto("/plan");
});

test("moves a category up and changes its plan in the sheet", async ({
  page,
}) => {
  const items = page.getByRole("listitem");
  await expect(items.first()).toContainText(common.categories.sleep);

  await openRow(page, work);
  const dialog = page.getByRole("dialog", { name: work });
  await expect(dialog).toContainText("2 of 6");
  await dialog
    .getByRole("button", { name: label(sheet.up, { name: work }) })
    .click();
  await expect(dialog).toContainText("1 of 6");
  await expect(
    dialog.getByRole("button", { name: label(sheet.up, { name: work }) }),
  ).toBeDisabled();

  const more = dialog.getByRole("button", {
    name: label(sheet.more, { name: work }),
  });
  await more.click();
  await more.click();
  await expect(dialog).toContainText("8 h 30 min");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(items.first()).toContainText(work);
  await expect(items.first()).toContainText("8 h 30 min");

  await page.reload();
  await expect(items.first()).toContainText(work);
  await expect(items.first()).toContainText("8 h 30 min");
});

test("picks the days of a plan, never none", async ({ page }) => {
  await openRow(page, sport);
  const dialog = page.getByRole("dialog", { name: sport });
  const days = dialog.getByRole("group", { name: common.weekdays.label });
  await days.getByRole("button", { name: "Sunday" }).click();
  await expect(dialog).toContainText("Mon–Sat");

  for (const day of ["Monday", "Tuesday", "Wednesday", "Thursday", "Friday"]) {
    await days.getByRole("button", { name: day }).click();
  }
  await days.getByRole("button", { name: "Saturday" }).click();
  await expect(page.getByText(plan.oneDay)).toBeVisible();
  await expect(days.getByRole("button", { name: "Saturday" })).toHaveAttribute(
    "aria-pressed",
    "true",
  );
});

test("hides a category from the Plan and the form", async ({ page }) => {
  await openRow(page, sport);
  await page.getByRole("button", { name: sheet.hide }).click();
  await expect(
    page.getByText(label(plan.hidden, { name: sport })),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: plan.hiddenTitle }),
  ).toBeVisible();
  await expect(
    page.getByRole("list").first().getByRole("listitem"),
  ).toHaveCount(5);

  await page.getByRole("button", { name: common.nav.add }).click();
  await expect(page.getByRole("radio", { name: sport })).toHaveCount(0);
  await page.keyboard.press("Escape");

  await page
    .getByRole("button", { name: label(plan.row.showLabel, { name: sport }) })
    .click();
  await expect(
    page.getByRole("heading", { name: plan.hiddenTitle }),
  ).toHaveCount(0);
});

test("the week starts on the day from the settings", async ({ page }) => {
  const row = page.getByRole("listitem").first();
  await expect(row).toHaveText(/MonTue.*Sun$/);

  await mockApi(page, [], [], { weekStart: 0 });
  await page.reload();
  await expect(row).toHaveText(/SunMon.*Sat$/);
  await openRow(page, common.categories.sleep);
  await expect(
    page
      .getByRole("group", { name: common.weekdays.label })
      .getByRole("button")
      .first(),
  ).toHaveAccessibleName("Sunday");
});

test("the sheet sums the last 7 days", async ({ page }) => {
  await mockApi(page, [
    { date: localDay(), category: "sport", name: "Run", minutes: 45, note: "" },
    {
      date: localDay(-3),
      category: "sport",
      name: "Gym",
      minutes: 30,
      note: "",
    },
    {
      date: localDay(-9),
      category: "sport",
      name: "Old",
      minutes: 60,
      note: "",
    },
  ]);
  await page.goto("/plan?cat=sport");
  await expect(
    page.getByRole("dialog", { name: sport }).getByRole("img", {
      name: label(sheet.pastLabel, { sum: "1 h 15 min" }),
    }),
  ).toBeVisible();
});

test("an arc of the clock opens its sheet", async ({ page }) => {
  const clock = page.getByRole("img", { name: /^Planned / });
  const box = await clock.boundingBox();
  if (!box) throw new Error("no clock");
  const zoom = box.width / 350;
  // The middle of Sleep's 8 h, the first arc.
  const [x, y] = arcPoint(BIG, 240 / 1440)
    .split(" ")
    .map(Number);
  await page.mouse.click(box.x + x * zoom, box.y + y * zoom);
  await expect(
    page.getByRole("dialog", { name: common.categories.sleep }),
  ).toBeVisible();
});

test("the Plan row of a category preview opens its sheet", async ({ page }) => {
  await page.goto("/?cat=sport");
  await page.getByRole("link", { name: /^Plan\s*1 h/ }).click();
  await expect(page).toHaveURL(/\/plan\?cat=sport$/);
  await expect(page.getByRole("dialog", { name: sport })).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page).toHaveURL(/\/plan$/);
});

test("goes to future days and shows the planned hours", async ({ page }) => {
  await page.getByRole("button", { name: "Next day" }).click();
  await expect(page.getByRole("heading", { name: /^Tomorrow/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /^Planned / })).toBeVisible();
});

test("the clock follows the finger: a short pull springs back, a long one changes the day", async ({
  page,
}) => {
  const clock = page.getByRole("img", { name: /^Planned / });
  const box = await clock.boundingBox();
  if (!box) throw new Error("no clock");
  const y = box.y + 20;
  const pull = async (by: number) => {
    await page.mouse.move(box.x + box.width / 2, y);
    await page.mouse.down();
    await page.mouse.move(box.x + box.width / 2 + by, y, { steps: 12 });
    await page.mouse.up();
  };
  await pull(-box.width * 0.1);
  await page.waitForTimeout(400);
  await expect(page.getByRole("heading", { name: /^Today/ })).toBeVisible();
  await pull(-box.width * 0.4);
  await expect(page.getByRole("heading", { name: /^Tomorrow/ })).toBeVisible();
  await expect(clock).toBeInViewport();
});

test("on a 320 px screen the days and the switch fit without sideways scroll", async ({
  page,
}) => {
  await page.setViewportSize({ width: 320, height: 700 });
  await page.goto("/plan?cat=sport");
  const dialog = page.getByRole("dialog", { name: sport });
  await expect(dialog.getByRole("button", { name: "Sunday" })).toBeInViewport();
  await expect(
    dialog.getByRole("radio", { name: sheet.entryTypes.span }),
  ).toBeInViewport();
  const overflow = await dialog.evaluate(
    (el) => el.scrollWidth - el.clientWidth,
  );
  expect(overflow).toBe(0);
});
