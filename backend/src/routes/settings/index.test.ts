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
    await patch({ planMinutes: { sport: 75 }, weekStart: 0 }).expect(200);
    const res = await patch({ daysPerWeek: { work: 6 } }).expect(200);

    const expected = {
      ...DEFAULT_SETTINGS,
      weekStart: 0,
      planMinutes: { ...DEFAULT_SETTINGS.planMinutes, sport: 75 },
      daysPerWeek: { ...DEFAULT_SETTINGS.daysPerWeek, work: 6 },
    };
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

  it("rejects invalid values with field errors", async () => {
    const res = await patch({
      order: ["sleep", "sleep", "work", "growth", "sport", "recovery"],
      planMinutes: { sleep: 20 },
      daysPerWeek: { work: 8 },
      weekStart: 3,
    }).expect(400);
    expect(res.body.errors).toEqual({
      order: ["orderInvalid"],
      planMinutes: ["planInvalid"],
      daysPerWeek: ["daysPerWeekInvalid"],
      weekStart: ["weekStartInvalid"],
    });

    const unknown = await patch({ planMinutes: { naps: 60 } }).expect(400);
    expect(unknown.body.errors.planMinutes).toEqual(["planInvalid"]);
    await patch({}).expect(400);
    await patch({ planMinutes: { sleep: 24 * 60 + 15 } }).expect(400);
  });
});
