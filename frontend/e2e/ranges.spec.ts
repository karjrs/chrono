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
  await expect(page.getByText("2h", { exact: true }).first()).toBeVisible();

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
  await page.getByRole("button", { name: "Show week" }).click();

  await expect(
    page.getByRole("heading", { name: range.now.week }),
  ).toBeVisible();
  await expect(page.getByRole("img", { name: /of 168 h/ })).toBeVisible();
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

test("up and down on the clock face change the range, with no loop", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/");
  const clock = page.getByRole("img", { name: /^Tracked/ });
  await expect(clock).toBeVisible();
  const pull = async (dy: number) => {
    const box = await clock.boundingBox();
    if (!box) throw new Error("no clock");
    const x = box.x + box.width / 2;
    const y = box.y + (box.height * 120) / 246;
    await page.mouse.move(x, y);
    await page.mouse.down();
    await page.mouse.move(x, y + dy, { steps: 6 });
    await page.mouse.up();
  };
  const heading = (name: string) => page.getByRole("heading", { name });

  await pull(-60);
  await expect(heading(range.now.week)).toBeVisible();
  await pull(-60);
  await expect(heading(range.now.month)).toBeVisible();
  await pull(-60);
  await expect(heading(range.now.year)).toBeVisible();
  // A fourth pull up stays on the year.
  await pull(-60);
  await expect(heading(range.now.year)).toBeVisible();
  await pull(60);
  await expect(heading(range.now.month)).toBeVisible();
  // A short pull springs back.
  await pull(-20);
  await expect(heading(range.now.month)).toBeVisible();
});
