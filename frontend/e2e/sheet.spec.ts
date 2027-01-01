import { expect, type Locator, type Page, test } from "@playwright/test";
import account from "../src/i18n/en/account.json";
import common from "../src/i18n/en/common.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import { localDay, mockApi } from "./mockApi";

// Slow, so only the distance decides.
const pull = async (page: Page, from: Locator, dy: number) => {
  // The sheet may still be changing its height.
  await page.waitForTimeout(400);
  const box = await from.boundingBox();
  if (!box) throw new Error("nothing to pull");
  const x = box.x + box.width / 2;
  const y = box.y + box.height / 2;
  await page.mouse.move(x, y);
  await page.mouse.down();
  await page.mouse.move(x, y + dy, { steps: 12 });
  await page.waitForTimeout(400);
  await page.mouse.up();
  // A release is no tap for 300 ms.
  await page.waitForTimeout(400);
};

test("a short pull springs back, a long one closes; New routine steps back to the list", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/");
  await page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  const title = sheet.getByRole("heading", { name: entrySheet.title });

  await pull(page, title, 60);
  await expect(sheet).toBeVisible();

  await sheet.getByRole("radio", { name: entrySheet.mode.routines }).click();
  await sheet.getByRole("button", { name: entrySheet.routines.new }).click();
  const routine = page.getByRole("dialog", { name: entrySheet.routineNew });
  await pull(
    page,
    routine.getByRole("heading", { name: entrySheet.routineNew }),
    160,
  );
  await expect(sheet.getByText(entrySheet.routines.emptyTitle)).toBeVisible();

  await pull(page, title, 160);
  await expect(page.getByRole("dialog")).toHaveCount(0);
});

test("pulling the question down deletes nothing", async ({ page }) => {
  await mockApi(page, [
    {
      date: localDay(),
      category: "work",
      name: "Report",
      minutes: 90,
      note: "",
    },
  ]);
  await page.goto("/account/data");
  await page.getByRole("button", { name: account.data.wipe }).click();
  const ask = page.getByRole("alertdialog", { name: account.data.wipeTitle });
  await pull(page, ask.getByText(account.data.wipeText), 160);
  await expect(ask).toHaveCount(0);
  await page.goto("/entries");
  await expect(page.getByText("Report")).toBeVisible();
});
