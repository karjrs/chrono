import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import plan from "../src/i18n/en/plan.json";
import start from "../src/i18n/en/start.json";
import { mockApi } from "./mockApi";

const { sleep, sport, chores } = common.categories;

test("sets the plan and the night on the first run, then never again", async ({
  page,
}) => {
  await mockApi(page, [], [], { startDone: false });
  await page.goto("/");
  await expect(page.getByRole("heading", { name: start.title })).toBeVisible();
  await expect(page.getByText("Step 1 of 2")).toBeVisible();
  await expect(page.getByText("21 h 30 min in total")).toBeVisible();

  await page
    .getByRole("button", { name: plan.sheet.more.replace("{name}", sport) })
    .click();
  await expect(page.getByText("2 h 15 min left")).toBeVisible();
  await page.getByRole("button", { name: chores, exact: true }).click();
  await expect(page.getByText(start.off)).toBeVisible();
  await page.getByRole("button", { name: start.next, exact: true }).click();

  await expect(
    page.getByRole("heading", { name: start.sleep.title }),
  ).toBeVisible();
  await page.getByLabel(start.sleep.from).fill("23:30");
  await expect(page.getByText("7 h 30 min in total")).toBeVisible();
  await page.getByRole("button", { name: start.done }).click();

  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
  await page.reload();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
  await page.goto("/plan");
  const list = page.getByRole("main").getByRole("list").first();
  await expect(
    list.getByRole("listitem").filter({ hasText: sport }),
  ).toContainText("1 h 15 min");
  await expect(
    list.getByRole("listitem").filter({ hasText: sleep }),
  ).toContainText("7 h 30 min");
  await expect(list).not.toContainText(chores);

  await page.goto("/routines");
  await expect(page.getByRole("main")).toContainText(start.sleep.name);
  await expect(page.getByRole("main")).toContainText("Automatically");
});

test("skip keeps the default plan", async ({ page }) => {
  await mockApi(page, [], [], { startDone: false });
  await page.goto("/");
  await page.getByRole("button", { name: start.skip }).click();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
});

test("the night step can be skipped, and is gone without sleep", async ({
  page,
}) => {
  await mockApi(page, [], [], { startDone: false });
  await page.goto("/");
  await page.getByRole("button", { name: sleep, exact: true }).click();
  await expect(page.getByText("Step 1 of 1")).toBeVisible();
  await page.getByRole("button", { name: sleep, exact: true }).click();
  await page.getByRole("button", { name: start.next, exact: true }).click();
  await page.getByRole("button", { name: start.sleep.skip }).click();
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();
});
