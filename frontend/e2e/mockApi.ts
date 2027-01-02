import type { Page } from "@playwright/test";
import common from "../src/i18n/en/common.json";

type Entry = {
  id: string;
  date: string;
  category: string;
  name: string;
  minutes: number;
  note: string;
  savedId?: string;
};

const settings = {
  order: ["sleep", "work", "growth", "sport", "recovery", "chores"],
  weekStart: 1,
  hidden: [],
  startDone: true,
  entryType: { sleep: "span" } as Record<string, string>,
  savedAsked: [] as string[],
  calendarRings: "categories",
  historyPercent: false,
  timeFormat: "short",
  background: { hills: true, clouds: true, stars: true, glow: true },
  numbers: { show: true, slots: ["plan", "goals", "end"] },
};

type Plan = { category: string; from: string; minutes: number; days: number[] };

const everyDay = [1, 2, 3, 4, 5, 6, 7];
const workdays = [1, 2, 3, 4, 5];
const PLANS: Plan[] = (
  [
    ["sleep", 480, everyDay],
    ["work", 480, workdays],
    ["growth", 90, workdays],
    // Every day, not the real Tue, Thu, Sat, Sun: specs run on any weekday.
    ["sport", 60, everyDay],
    ["recovery", 90, everyDay],
    ["chores", 90, everyDay],
  ] as const
).map(([category, minutes, days]) => ({
  category,
  from: "2000-01-01",
  minutes,
  days: [...days],
}));

// The browser's local day, shifted by `days`; specs run in the same zone.
export const localDay = (days = 0) => {
  const date = new Date();
  date.setDate(date.getDate() + days);
  return [
    date.getFullYear(),
    String(date.getMonth() + 1).padStart(2, "0"),
    String(date.getDate()).padStart(2, "0"),
  ].join("-");
};

// In-memory stand-in for the backend, so specs need no database.
type Saved = Pick<Entry, "category" | "name" | "minutes"> & {
  id: string;
  position?: number;
  createdAt?: string;
};

// The six the migration inserts, in the clock's order.
const CATEGORIES = [
  ["sleep", "moon", "plum"],
  ["work", "briefcase", "amber"],
  ["growth", "book", "lavender"],
  ["sport", "activity", "coral"],
  ["recovery", "leaf", "sage"],
  ["chores", "house", "sand"],
].map(([id, icon, color], i) => ({
  id,
  name: null,
  icon,
  color,
  createdAt: `2026-01-01T00:00:0${i}Z`,
}));

export const mockApi = async (
  page: Page,
  seed: Omit<Entry, "id">[] = [],
  seedSaved: Omit<Saved, "id">[] = [],
  seedSettings: Partial<typeof settings> = {},
  seedPlans: Plan[] = PLANS,
) => {
  let plans = structuredClone(seedPlans);
  let entries: Entry[] = seed.map((entry, i) => ({ id: `seed${i}`, ...entry }));
  let saved: Saved[] = seedSaved.map((item, i) => ({
    id: `saved${i}`,
    position: i,
    createdAt: `2026-01-01T00:00:0${i}Z`,
    ...item,
  }));
  let nextId = 1;

  let current = { ...structuredClone(settings), ...seedSettings };
  let categories = structuredClone(CATEGORIES) as {
    id: string;
    name: string | null;
    icon: string;
    color: string;
    createdAt: string;
  }[];
  await page.route("**/api/categories**", (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const [, , , id, count] = url.pathname.split("/");
    if (count) {
      return route.fulfill({
        json: { entries: entries.filter((e) => e.category === id).length },
      });
    }
    if (request.method() === "POST") {
      const { minutes, days, from, entryType, ...look } =
        request.postDataJSON();
      const category = { ...look, createdAt: new Date().toISOString() };
      categories = [...categories, category];
      plans = [...plans, { category: look.id, from, minutes, days }];
      current = {
        ...current,
        order: [...current.order, look.id],
        entryType: { ...current.entryType, [look.id]: entryType },
      };
      return route.fulfill({ status: 201, json: category });
    }
    if (request.method() === "PATCH") {
      categories = categories.map((c) =>
        c.id === id ? { ...c, ...request.postDataJSON() } : c,
      );
      return route.fulfill({ json: categories.find((c) => c.id === id) });
    }
    if (request.method() === "DELETE") {
      const move = url.searchParams.get("move");
      const fix = <T extends { category: string }>(list: T[]) =>
        move
          ? list.map((e) => (e.category === id ? { ...e, category: move } : e))
          : list.filter((e) => e.category !== id);
      entries = fix(entries);
      saved = fix(saved);
      categories = categories.filter((c) => c.id !== id);
      plans = plans.filter((plan) => plan.category !== id);
      current = {
        ...current,
        order: current.order.filter((other) => other !== id),
        hidden: current.hidden.filter((other) => other !== id),
      };
      return route.fulfill({ status: 204 });
    }
    return route.fulfill({ json: categories });
  });
  await page.route("**/api/settings", (route) => {
    const request = route.request();
    if (request.method() === "PATCH") {
      current = { ...current, ...request.postDataJSON() };
    }
    return route.fulfill({ json: current });
  });
  await page.route("**/api/plans", (route) => {
    const request = route.request();
    if (request.method() === "PUT") {
      const plan: Plan = request.postDataJSON();
      plans = [
        ...plans.filter(
          (other) =>
            other.category !== plan.category || other.from !== plan.from,
        ),
        plan,
      ];
      return route.fulfill({ json: plan });
    }
    return route.fulfill({ json: plans });
  });
  await page.route("**/api/saved**", (route) => {
    const request = route.request();
    const id = new URL(request.url()).pathname.split("/")[3];
    if (request.method() === "POST") {
      const item = {
        position: saved.length,
        createdAt: new Date().toISOString(),
        ...request.postDataJSON(),
      };
      saved.push(item);
      return route.fulfill({ status: 201, json: item });
    }
    if (request.method() === "PATCH") {
      saved = saved
        .map((item) =>
          item.id === id ? { ...item, ...request.postDataJSON() } : item,
        )
        .sort((a, b) => (a.position ?? 0) - (b.position ?? 0));
      return route.fulfill({ json: saved.find((item) => item.id === id) });
    }
    if (request.method() === "DELETE") {
      saved = saved.filter((item) => item.id !== id);
      return route.fulfill({ status: 204 });
    }
    return route.fulfill({ json: saved });
  });
  // Registered after /api/saved, so it wins. The real fill is tested on the
  // backend; here nothing is owed.
  await page.route("**/api/saved/fill", (route) =>
    route.fulfill({ json: { added: 0 } }),
  );
  await page.route("**/api/backup", (route) => {
    const request = route.request();
    if (request.method() === "PUT") {
      const backup = request.postDataJSON();
      if (backup.version !== 1) {
        return route.fulfill({ status: 400, json: { errors: {} } });
      }
      ({ entries, saved, settings: current } = backup);
      plans = backup.plans ?? plans;
      return route.fulfill({ json: { entries: entries.length } });
    }
    return route.fulfill({
      json: {
        version: 1,
        createdAt: new Date().toISOString(),
        entries,
        saved,
        settings: current,
        plans,
      },
    });
  });
  await page.route("**/api/entries**", async (route) => {
    const request = route.request();
    const url = new URL(request.url());
    const id = url.pathname.split("/")[3];

    switch (request.method()) {
      case "GET": {
        const from = url.searchParams.get("from") ?? "";
        const to = url.searchParams.get("to") ?? "";
        return route.fulfill({
          json: entries.filter((e) => e.date >= from && e.date <= to),
        });
      }
      case "POST": {
        const entry = { id: String(nextId++), ...request.postDataJSON() };
        entries.push(entry);
        return route.fulfill({ status: 201, json: entry });
      }
      case "PATCH": {
        entries = entries.map((entry) =>
          entry.id === id ? { ...entry, ...request.postDataJSON() } : entry,
        );
        return route.fulfill({
          json: entries.find((entry) => entry.id === id),
        });
      }
      case "DELETE":
        entries = id ? entries.filter((entry) => entry.id !== id) : [];
        return route.fulfill({ status: 204 });
    }
  });
};

// Sets "How long?" on the time picker's wheels, by hours and quarters from
// where they stand, then "Done".
export const setLength = async (page: Page, hours: number, quarters = 0) => {
  const time = common.timePicker;
  await page.getByRole("button", { name: /^How long:/ }).click();
  await turn(page, time.hours, hours);
  await turn(page, time.minutes, quarters);
  await page.getByRole("button", { name: time.done }).click();
};

export const turn = async (page: Page, wheel: string, by: number) => {
  const box = page.getByRole("spinbutton", { name: wheel, exact: true });
  for (let i = 0; i < Math.abs(by); i++)
    await box.press(by > 0 ? "ArrowUp" : "ArrowDown");
};
