import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import plan from "../src/i18n/en/plan.json";
import start from "../src/i18n/en/start.json";
import { mockApi } from "./mockApi";

test("sets the plan on the first run, then never again", async ({ page }) => {
  await mockApi(page, [], [], { startDone: false });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: start.title })).toBeVisible();
  await expect(page.getByText("21 h 30 min in total")).toBeVisible();

  const sport = common.categories.sport;
  await page
    .getByRole("button", { name: plan.row.more.replace("{name}", sport) })
    .click();
  await expect(page.getByText("2 h 15 min left")).toBeVisible();
  await page.getByRole("button", { name: start.done }).click();

  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
  await page.reload();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
  await page.goto("/plan");
  await expect(
    page.getByRole("listitem").filter({ hasText: sport }),
  ).toContainText("1 h 15 min");
});

test("skip keeps the default plan", async ({ page }) => {
  await mockApi(page, [], [], { startDone: false });
  await page.goto("/");
  await page.getByRole("button", { name: start.skip }).click();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
});
