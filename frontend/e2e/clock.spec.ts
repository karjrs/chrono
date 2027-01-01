import { expect, type Page, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import today from "../src/i18n/en/today.json";
import { arcPoint } from "../src/utils/helpers/arc";
import { BIG } from "../src/utils/helpers/arc/consts";
import { localDay, mockApi } from "./mockApi";

const entry = (category: string, name: string, minutes: number) => ({
  date: localDay(),
  category,
  name,
  minutes,
  note: "",
});

test.beforeEach(async ({ page }) => {
  await mockApi(page, [
    entry("sleep", "Night", 480),
    entry("work", "Office", 340),
  ]);
  await page.goto("/");
});

// The middle of Work's arc on screen: Sleep's 8 h come first.
const onWork = async (page: Page) => {
  const clock = page.getByRole("img", { name: /^Tracked 13 h 40 min/ });
  const box = await clock.boundingBox();
  if (!box) throw new Error("no clock");
  const zoom = box.width / 350;
  const [x, y] = arcPoint(BIG, (480 + 170) / 1440)
    .split(" ")
    .map(Number);
  return { x: box.x + x * zoom, y: box.y + y * zoom };
};

const heading = (page: Page, name: string) =>
  page.getByRole("heading", { name, exact: false });

test("the icon steps through the ranges and back to the same day", async ({
  page,
}) => {
  for (const [scope, name] of [
    ["week", today.range.now.week],
    ["month", today.range.now.month],
    ["year", today.range.now.year],
    ["day", today.range.now.day],
  ]) {
    await page.getByRole("button", { name: `Show ${scope}` }).click();
    await expect(heading(page, name)).toBeVisible();
  }
});

test("a tapped arc opens its preview, where the icon keeps the category", async ({
  page,
}) => {
  const at = await onWork(page);
  await page.mouse.click(at.x, at.y);
  await expect(
    page.getByRole("heading", { name: common.categories.work }),
  ).toBeVisible();
  await page.getByRole("button", { name: "Show week" }).click();
  await expect(heading(page, today.range.now.week)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: common.categories.work }),
  ).toBeVisible();
});

test("a held arc shows its category until the finger lifts", async ({
  page,
}) => {
  const clock = page.getByRole("img", { name: /^Tracked 13 h 40 min/ });
  const centre = clock.locator("..");
  const at = await onWork(page);
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await expect(centre.getByText(common.categories.work)).toBeVisible();
  await expect(centre).toContainText("5 h40 min");
  await page.mouse.move(at.x - 100, at.y, { steps: 5 });
  await page.mouse.up();
  await expect(centre).toContainText("13 h40 min");
  await expect(heading(page, today.range.now.day)).toBeVisible();
  await expect(
    page.getByRole("heading", { name: common.categories.work }),
  ).toBeHidden();
});

test("a fast swipe started on an arc changes the day", async ({ page }) => {
  const at = await onWork(page);
  await page.mouse.move(at.x, at.y);
  await page.mouse.down();
  await page.mouse.move(at.x + 120, at.y, { steps: 4 });
  await page.mouse.up();
  await expect(heading(page, today.range.prev.day)).toBeVisible();
});
