import type { Page } from "@playwright/test";

type Entry = {
  id: string;
  date: string;
  category: string;
  name: string;
  minutes: number;
  note: string;
};

const settings = {
  order: ["sleep", "work", "growth", "sport", "recovery", "chores"],
  planMinutes: {
    sleep: 480,
    work: 480,
    growth: 90,
    sport: 60,
    recovery: 90,
    chores: 90,
  },
  daysPerWeek: {
    sleep: 7,
    work: 5,
    growth: 5,
    sport: 4,
    recovery: 7,
    chores: 7,
  },
  weekStart: 1,
  hidden: [],
  startDone: true,
};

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
type Saved = Pick<Entry, "category" | "name" | "minutes"> & { id: string };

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
) => {
  let entries: Entry[] = seed.map((entry, i) => ({ id: `seed${i}`, ...entry }));
  let saved: Saved[] = seedSaved.map((item, i) => ({
    id: `saved${i}`,
    ...item,
  }));
  let nextId = 1;

  await page.route("**/api/categories", (route) =>
    route.fulfill({ json: CATEGORIES }),
  );

  let current = { ...structuredClone(settings), ...seedSettings };
  await page.route("**/api/settings", (route) => {
    const request = route.request();
    if (request.method() === "PATCH") {
      const changes = request.postDataJSON();
      current = {
        ...current,
        ...changes,
        planMinutes: { ...current.planMinutes, ...changes.planMinutes },
        daysPerWeek: { ...current.daysPerWeek, ...changes.daysPerWeek },
      };
    }
    return route.fulfill({ json: current });
  });
  await page.route("**/api/saved**", (route) => {
    const request = route.request();
    const id = new URL(request.url()).pathname.split("/")[3];
    if (request.method() === "POST") {
      const item = request.postDataJSON();
      saved.push(item);
      return route.fulfill({ status: 201, json: item });
    }
    if (request.method() === "DELETE") {
      saved = saved.filter((item) => item.id !== id);
      return route.fulfill({ status: 204 });
    }
    return route.fulfill({ json: saved });
  });
  await page.route("**/api/backup", (route) => {
    const request = route.request();
    if (request.method() === "PUT") {
      const backup = request.postDataJSON();
      if (backup.version !== 1) {
        return route.fulfill({ status: 400, json: { errors: {} } });
      }
      ({ entries, saved, settings: current } = backup);
      return route.fulfill({ json: { entries: entries.length } });
    }
    return route.fulfill({
      json: {
        version: 1,
        createdAt: new Date().toISOString(),
        entries,
        saved,
        settings: current,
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
