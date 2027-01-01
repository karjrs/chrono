import { expect, test } from "@playwright/test";
import common from "../src/i18n/en/common.json";
import entrySheet from "../src/i18n/en/entrySheet.json";
import plan from "../src/i18n/en/plan.json";
import { mockApi } from "./mockApi";

const form = entrySheet.form;

test("adds an entry offline and sends it when back online", async ({
  page,
  context,
}) => {
  await mockApi(page);
  const posts: string[] = [];
  page.on("request", (request) => {
    if (request.method() === "POST" && request.url().includes("/api/entries"))
      posts.push(request.url());
  });
  await page.goto("/");
  await expect(page.getByText(common.emptyDay.text)).toBeVisible();

  await context.setOffline(true);
  await page
    .getByRole("navigation")
    .getByRole("button", { name: common.nav.add })
    .click();
  const sheet = page.getByRole("dialog", { name: entrySheet.title });
  await sheet.getByRole("radio", { name: common.categories.sport }).click();
  await sheet.getByLabel(form.nameLabel).fill("Run");
  await sheet.getByLabel(form.minutes, { exact: true }).fill("45");
  await sheet.getByRole("button", { name: form.add, exact: true }).click();

  await expect(sheet).toBeHidden();
  await expect(
    page.getByRole("button", { name: /^Sport, 45 min of 1 h/ }),
  ).toBeVisible();
  expect(posts).toHaveLength(0);

  await context.setOffline(false);
  await expect.poll(() => posts.length).toBe(1);
  await expect(
    page.getByRole("button", { name: /^Sport, 45 min of 1 h/ }),
  ).toBeVisible();
});

test("sends a change queued offline after the app is reopened", async ({
  page,
}) => {
  await mockApi(page);
  let puts = 0;
  page.on("request", (request) => {
    if (request.method() === "PUT") puts++;
  });
  await page.goto("/plan?cat=sport");
  const more = page.getByRole("button", {
    name: plan.sheet.more.replace("{name}", common.categories.sport),
  });
  await expect(more).toBeVisible();

  // The app thinks it is offline while the network still works, so it can reload.
  await page.evaluate(() => window.dispatchEvent(new Event("offline")));
  await more.click();
  const sport = page.getByRole("dialog");
  await expect(sport).toContainText("1 h 15 min");
  // The throttled save puts the queued change in localStorage.
  await expect
    .poll(() =>
      page.evaluate(
        () =>
          JSON.parse(localStorage.getItem("REACT_QUERY_OFFLINE_CACHE") ?? "{}")
            .clientState?.mutations?.length ?? 0,
      ),
    )
    .toBe(1);
  expect(puts).toBe(0);

  await page.reload();
  await expect.poll(() => puts).toBe(1);
  await expect(sport).toContainText("1 h 15 min");
});
