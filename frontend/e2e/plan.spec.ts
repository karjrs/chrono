import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import plan from "../src/i18n/en/plan.json";
import { mockApi } from "./mockApi";

const row = plan.row;
const label = (template: string, name: string) =>
  template.replace("{name}", name);

test.beforeEach(async ({ page }) => {
  await mockApi(page);
  await page.goto("/plan");
});

test("moves a category up and changes its plan", async ({ page }) => {
  const work = common.categories.work;
  const items = page.getByRole("listitem");
  await expect(items.first()).toContainText(common.categories.sleep);

  await page.getByRole("button", { name: label(row.up, work) }).click();
  await expect(items.first()).toContainText(work);
  await expect(items.first()).toContainText("priority 1");

  const more = page.getByRole("button", { name: label(row.more, work) });
  await more.click();
  await more.click();
  await expect(items.first()).toContainText("8 h 30 min");

  await page.reload();
  await expect(items.first()).toContainText(work);
  await expect(items.first()).toContainText("8 h 30 min");
});

test("warns when the plan is over 24 hours", async ({ page }) => {
  const more = page.getByRole("button", {
    name: label(row.more, common.categories.sleep),
  });
  // 1290 min planned; 11 × 15 more passes 1440.
  for (let i = 0; i < 11; i++) await more.click();
  await expect(page.getByRole("main").getByRole("alert")).toContainText("24 h");
});
