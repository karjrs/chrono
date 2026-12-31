import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import today from "../src/i18n/en/today.json";
import { localDay, mockApi } from "./mockApi";

const range = today.range;

test("steps back a day with the arrow and a swipe", async ({ page }) => {
  await mockApi(page, [
    {
      date: localDay(-1),
      category: "work",
      name: "Report",
      minutes: 120,
      note: "",
    },
  ]);
  await page.goto("/");
  const next = page.getByRole("button", { name: range.next.day });
  await expect(next).toBeDisabled();

  await page.getByRole("button", { name: range.previous.day }).click();
  await expect(
    page.getByRole("heading", { name: range.prev.day }),
  ).toBeVisible();
  await expect(page.getByText("2 h", { exact: true }).first()).toBeVisible();

  // Swipe left over the clock: back to today.
  const clock = page.getByRole("img").first();
  const box = await clock.boundingBox();
  if (!box) throw new Error("no clock");
  const y = box.y + box.height / 2;
  await page.mouse.move(box.x + box.width - 20, y);
  await page.mouse.down();
  await page.mouse.move(box.x + 20, y, { steps: 5 });
  await page.mouse.up();
  await expect(
    page.getByRole("heading", { name: range.now.day }),
  ).toBeVisible();
});

test("picks the week range and keeps it in the URL", async ({ page }) => {
  await mockApi(page);
  await page.goto("/");
  await page
    .getByRole("heading", { name: range.now.day })
    .getByRole("button")
    .click();
  await page.getByRole("button", { name: range.scopes.week }).click();

  await expect(
    page.getByRole("heading", { name: range.now.week }),
  ).toBeVisible();
  await expect(page.getByText("of 168 h")).toBeVisible();
  await expect(page).toHaveURL(/range=week/);

  await page.getByRole("link", { name: common.nav.today }).click();
  await expect(
    page.getByRole("heading", { name: range.now.day }),
  ).toBeVisible();
});

test("fills the clock past 24 h without a warning", async ({ page }) => {
  await mockApi(page, [
    {
      date: localDay(-2),
      category: "work",
      name: "Mail",
      minutes: 900,
      note: "",
    },
    {
      date: localDay(-2),
      category: "sleep",
      name: "Night",
      minutes: 600,
      note: "",
    },
  ]);
  await page.goto("/?range=day&offset=-2");
  await expect(page.getByText(today.clock.whole.day)).toBeVisible();
  await expect(page.getByRole("main").getByRole("alert")).toHaveCount(0);
});
