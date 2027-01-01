import { expect, type Page, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import { mockApi, turn } from "./mockApi";

const time = common.timePicker;

test.beforeEach(async ({ page }) => {
  await mockApi(page, []);
  await page.goto("/");
  await page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();
});

// A point on the dial of two hours: 12 at the top, `ring` of its radius.
const dialPoint = async (page: Page, minute: number, ring = 106 / 124) => {
  const box = await page.locator("svg[viewBox='0 0 248 248']").boundingBox();
  if (!box) throw new Error("no dial");
  const angle = ((minute / 720) * 360 - 90) * (Math.PI / 180);
  const r = (box.width / 2) * ring;
  return {
    x: box.x + box.width / 2 + r * Math.cos(angle),
    y: box.y + box.height / 2 + r * Math.sin(angle),
  };
};

test("picks sleep hours on the dial and the wheels", async ({ page }) => {
  const field = page.getByRole("button", { name: /^Hours: from/ });
  await expect(field).toHaveAccessibleName(/from 23:00 to 7:00, 8 h/);

  // Back without "Done" keeps the old hours.
  await field.click();
  await expect(
    page.getByRole("dialog", { name: time.hoursTitle }),
  ).toBeVisible();
  await turn(page, "End, hour", -2);
  await page.keyboard.press("Escape");
  await expect(field).toHaveAccessibleName(/from 23:00 to 7:00/);
  await expect(field).toBeFocused();

  // The end grip dragged from 7:00 to 6:30.
  await field.click();
  const sheet = page.getByRole("dialog", { name: time.hoursTitle });
  // The sheet grows to the picker first.
  await sheet.evaluate((el) =>
    Promise.all(
      el.getAnimations({ subtree: true }).map((motion) => motion.finished),
    ),
  );
  const start = await dialPoint(page, 420);
  await page.mouse.move(start.x, start.y);
  await page.mouse.down();
  for (const minute of [415, 405, 395, 390]) {
    const at = await dialPoint(page, minute);
    await page.mouse.move(at.x, at.y);
  }
  await page.mouse.up();
  await expect(sheet).toBeVisible();
  await expect(sheet.getByText("7 h 30 min")).toBeVisible();
  await expect(
    sheet.getByRole("spinbutton", { name: "End, minutes" }),
  ).toHaveAttribute("aria-valuenow", "30");

  // A tap at 9 starts there, with the same length.
  const nine = await dialPoint(page, 540);
  await page.mouse.click(nine.x, nine.y);
  await expect(
    sheet.getByRole("spinbutton", { name: "Start, hour" }),
  ).toHaveAttribute("aria-valuenow", "9");
  await sheet.getByRole("button", { name: time.done }).click();

  await expect(
    page.getByRole("dialog", { name: entrySheet.title }),
  ).toBeVisible();
  await expect(field).toHaveAccessibleName(/from 9:00 to 16:30, 7 h 30 min/);
});

test("picks a duration, with Done off at zero", async ({ page }) => {
  await page.getByRole("radio", { name: common.categories.work }).click();
  const field = page.getByRole("button", { name: /^How long:/ });
  await expect(field).toContainText(time.pickLength);
  await field.click();
  const done = page.getByRole("button", { name: time.done });
  await expect(done).toBeDisabled();
  await turn(page, time.hours, 2);
  await turn(page, time.minutes, 1);
  await expect(done).toBeEnabled();
  await done.click();
  await expect(field).toContainText("2 h 15 min");
});
