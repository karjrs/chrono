import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import plan from "../src/i18n/en/plan.json";
import { mockApi } from "./mockApi";

const row = plan.row;
const label = (template: string, values: Record<string, string>) =>
  Object.entries(values).reduce(
    (text, [key, value]) => text.replace(`{${key}}`, value),
    template,
  );
const sport = common.categories.sport;

test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await page.goto("/plan");
});

test("moves a category up and changes its plan", async ({ page }) => {
  const work = common.categories.work;
  const items = page.getByRole("listitem");
  await expect(items.first()).toContainText(common.categories.sleep);

  await page
    .getByRole("button", { name: label(row.up, { name: work }) })
    .click();
  await expect(items.first()).toContainText(work);
  await expect(items.first()).toContainText("priority 1");

  const more = page.getByRole("button", {
    name: label(row.more, { name: work }),
  });
  await more.click();
  await more.click();
  await expect(items.first()).toContainText("8 h 30 min");

  await page.reload();
  await expect(items.first()).toContainText(work);
  await expect(items.first()).toContainText("8 h 30 min");
});

test("picks the days of a plan, never none", async ({ page }) => {
  await page
    .getByRole("button", {
      name: label(row.toggle, { name: sport, days: "every day" }),
    })
    .click();
  const days = page.getByRole("group", { name: common.weekdays.label });
  await days.getByRole("button", { name: "Sunday" }).click();
  await expect(
    page.getByRole("listitem").filter({ hasText: sport }),
  ).toContainText("Mon–Sat");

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
  await page
    .getByRole("button", {
      name: label(row.toggle, { name: sport, days: "every day" }),
    })
    .click();
  await page.getByRole("button", { name: row.hide }).click();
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
    .getByRole("button", { name: label(row.showLabel, { name: sport }) })
    .click();
  await expect(
    page.getByRole("heading", { name: plan.hiddenTitle }),
  ).toHaveCount(0);
});

test("goes to future days and shows the planned hours", async ({ page }) => {
  await page.getByRole("button", { name: "Next day" }).click();
  await expect(page.getByRole("heading", { name: /^Tomorrow/ })).toBeVisible();
  await expect(page.getByRole("img", { name: /^Planned / })).toBeVisible();
});
