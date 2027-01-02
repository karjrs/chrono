import { app } from "@root/app.js";
import { DEFAULT_SETTINGS } from "@utils/consts/settings/index.js";
import request from "supertest";
import { describe, expect, it } from "vitest";

const patch = (body: object) => request(app).patch("/api/settings").send(body);

describe("/api/settings", () => {
  it("returns the defaults until something is saved", async () => {
    const res = await request(app).get("/api/settings").expect(200);
    expect(res.body).toEqual(DEFAULT_SETTINGS);
  });

  it("merges a change into the stored settings", async () => {
    await patch({ weekStart: 0 }).expect(200);
    const res = await patch({ startDone: true }).expect(200);

    const expected = { ...DEFAULT_SETTINGS, weekStart: 0, startDone: true };
    expect(res.body).toEqual(expected);
    const stored = await request(app).get("/api/settings").expect(200);
    expect(stored.body).toEqual(expected);
  });

  it("saves a new priority order", async () => {
    const order = [...DEFAULT_SETTINGS.order].reverse();
    const res = await patch({ order }).expect(200);
    expect(res.body.order).toEqual(order);
  });

  it("hides categories, never all of them", async () => {
    const res = await patch({ hidden: ["sport"] }).expect(200);
    expect(res.body.hidden).toEqual(["sport"]);

    const all = await patch({ hidden: DEFAULT_SETTINGS.order }).expect(400);
    expect(all.body.errors.hidden).toEqual(["hiddenInvalid"]);
    await patch({ hidden: ["sport", "sport"] }).expect(400);
  });

  it("remembers that the start screen was shown", async () => {
    const res = await patch({ startDone: true }).expect(200);
    expect(res.body.startDone).toBe(true);
    await patch({ startDone: "yes" }).expect(400);
  });

  it("keeps the calendar rings in one colour", async () => {
    const res = await patch({ calendarRings: "single" }).expect(200);
    expect(res.body.calendarRings).toBe("single");
    const bad = await patch({ calendarRings: "none" }).expect(400);
    expect(bad.body.errors.calendarRings).toEqual(["calendarRingsInvalid"]);
    await patch({ historyPercent: "yes" }).expect(400);
  });

  it("keeps the time format, the landscape parts and the numbers", async () => {
    const res = await patch({
      timeFormat: "decimal",
      background: { hills: false, clouds: true, stars: true, glow: false },
      numbers: { show: true, slots: ["end", "none", "none"] },
    }).expect(200);
    expect(res.body.timeFormat).toBe("decimal");
    expect(res.body.background.hills).toBe(false);
    expect(res.body.numbers.slots).toEqual(["end", "none", "none"]);
    const bad = await patch({ timeFormat: "long" }).expect(400);
    expect(bad.body.errors.timeFormat).toEqual(["timeFormatInvalid"]);
    await patch({ background: { hills: true } }).expect(400);
    await patch({
      numbers: { show: true, slots: ["plan", "plan", "none"] },
    }).expect(400);
  });

  it("rejects invalid values with field errors", async () => {
    const res = await patch({
      order: ["sleep", "sleep", "work", "growth", "sport", "recovery"],
      weekStart: 3,
    }).expect(400);
    expect(res.body.errors).toEqual({
      order: ["orderInvalid"],
      weekStart: ["weekStartInvalid"],
    });

    await patch({}).expect(400);
  });
});
