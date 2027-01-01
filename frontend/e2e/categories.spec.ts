import { expect, type Page, test } from "@playwright/test";
import category from "../src/i18n/en/category.json";
import common from "../src/i18n/en/common.json";
import plan from "../src/i18n/en/plan.json";
import routines from "../src/i18n/en/routines.json";
import { localDay, mockApi } from "./mockApi";

const fill = (template: string, values: Record<string, string | number>) =>
  Object.entries(values).reduce(
    (text, [key, value]) => text.replace(`{${key}}`, String(value)),
    template,
  );
const form = (page: Page, title: string) =>
  page.getByRole("dialog", { name: title });
const openRow = (page: Page, name: string) =>
  page.getByRole("button", { name: new RegExp(`^${name}, .*Set the plan`) });

test("adds a category, edits it and deletes it from the plan", async ({
  page,
}) => {
  await mockApi(page);
  await page.goto("/plan");

  await page.getByRole("button", { name: plan.add }).click();
  const add = form(page, category.new);
  await add.getByLabel(category.name, { exact: true }).fill("Guitar");
  await expect(
    add.getByRole("radio", {
      name: fill(category.colorTaken, {
        name: category.colors.plum,
        by: common.categories.sleep,
      }),
    }),
  ).toBeDisabled();
  await add.getByRole("radio", { name: category.colors.blue }).click();
  await add.getByRole("radio", { name: category.icons.music }).click();
  await add.getByRole("button", { name: category.add }).click();
  await expect(
    page.getByText(fill(category.added, { name: "Guitar" })),
  ).toBeVisible();
  const list = page.getByRole("main").getByRole("list").first();
  await expect(list.getByRole("listitem").last()).toContainText("Guitar");

  await openRow(page, "Guitar").click();
  await page.getByRole("button", { name: plan.sheet.edit }).click();
  const edit = form(page, category.edit);
  await edit.getByLabel(category.name, { exact: true }).fill("Sport");
  await edit.getByRole("button", { name: category.save }).click();
  await expect(edit.getByRole("alert")).toHaveText(
    "You already have a category with this name.",
  );
  await edit.getByLabel(category.name, { exact: true }).fill("Bass");
  await edit.getByRole("button", { name: category.save }).click();
  await expect(list.getByRole("listitem").last()).toContainText("Bass");

  await openRow(page, "Bass").click();
  await page.getByRole("button", { name: plan.sheet.edit }).click();
  await form(page, category.edit)
    .getByRole("button", { name: category.delete })
    .click();
  const ask = page.getByRole("alertdialog");
  await expect(ask).toContainText("It has no entries.");
  await ask.getByRole("button", { name: category.remove.drop }).click();
  await expect(
    page.getByText(fill(category.remove.deleted, { name: "Bass" })),
  ).toBeVisible();
  await expect(list).not.toContainText("Bass");
});

test("moves the entries when a used category is deleted", async ({ page }) => {
  await mockApi(page, [
    {
      date: localDay(),
      category: "sport",
      name: "Running",
      minutes: 45,
      note: "",
    },
  ]);
  await page.goto("/plan");
  await openRow(page, common.categories.sport).click();
  await page.getByRole("button", { name: plan.sheet.edit }).click();
  await form(page, category.edit)
    .getByRole("button", { name: category.delete })
    .click();
  const ask = page.getByRole("alertdialog");
  await expect(ask).toContainText("It has 1 entry.");
  await ask
    .getByLabel(category.remove.moveTo)
    .selectOption({ label: common.categories.work });
  await ask.getByRole("button", { name: category.remove.move }).click();
  await expect(
    page.getByRole("main").getByRole("list").first(),
  ).not.toContainText(common.categories.sport);

  await page.goto("/entries");
  await expect(page.getByRole("main")).toContainText(common.categories.work);
});

test("changes a routine's category, or gives it a new one", async ({
  page,
}) => {
  await mockApi(
    page,
    [],
    [{ category: "sport", name: "Running", minutes: 45 }],
  );
  await page.goto("/routines");

  const button = (name: string) =>
    page.getByRole("button", {
      name: fill(routines.category.label, { name: "Running", category: name }),
    });
  await button(common.categories.sport).click();
  const sheet = page.getByRole("dialog", { name: routines.category.change });
  await sheet.getByRole("radio", { name: common.categories.work }).click();
  await expect(
    page.getByText(
      fill(routines.category.now, {
        name: "Running",
        category: common.categories.work,
      }),
    ),
  ).toBeVisible();

  await button(common.categories.work).click();
  await sheet.getByRole("button", { name: routines.category.new }).click();
  const add = form(page, category.new);
  await add.getByLabel(category.name, { exact: true }).fill("Outdoors");
  await add.getByRole("button", { name: category.add }).click();
  await expect(button("Outdoors")).toBeVisible();
});
