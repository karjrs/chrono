import { app } from "@root/app.js";
import request from "supertest";
import { describe, expect, it } from "vitest";

describe("/api/categories", () => {
  it("lists the six on the start in the clock's order, unnamed", async () => {
    const res = await request(app).get("/api/categories").expect(200);
    expect(res.body.map((c: { id: string }) => c.id)).toEqual([
      "sleep",
      "work",
      "growth",
      "sport",
      "recovery",
      "chores",
    ]);
    expect(res.body[0]).toMatchObject({
      name: null,
      icon: "moon",
      color: "plum",
    });
    expect(res.body.map((c: { kind: string }) => c.kind)).toEqual([
      "sleep",
      "work",
      "learning",
      "movement",
      "rest",
      "home",
    ]);
  });
});

const guitar = {
  name: "Guitar",
  icon: "music",
  color: "blue",
  minutes: 45,
  days: [1, 2, 3, 4, 5],
  from: "2027-01-01",
  entryType: "duration",
};
const add = (body: object) => request(app).post("/api/categories").send(body);

describe("custom categories", () => {
  it("adds one at the end of the priorities, with its plan", async () => {
    const { body } = await add(guitar).expect(201);
    expect(body).toMatchObject({
      name: "Guitar",
      icon: "music",
      color: "blue",
      kind: "other",
    });

    const settings = (await request(app).get("/api/settings")).body;
    expect(settings.order.at(-1)).toBe(body.id);
    expect(settings.entryType[body.id]).toBe("duration");
    const plans = (await request(app).get("/api/plans")).body;
    expect(plans).toContainEqual(
      expect.objectContaining({ category: body.id, minutes: 45 }),
    );
    // A repeat whose answer was lost gets the same category back.
    const repeat = await add({ ...guitar, id: body.id }).expect(201);
    expect(repeat.body.id).toBe(body.id);
    expect((await request(app).get("/api/categories")).body).toHaveLength(7);

    // Its id works for entries at once.
    await request(app)
      .post("/api/entries")
      .send({
        date: "2027-01-01",
        category: body.id,
        name: "Scales",
        minutes: 20,
      })
      .expect(201);
  });

  it("refuses a taken name, colour or icon, a bad one and an eleventh", async () => {
    await add(guitar).expect(201);
    const taken = await add({ ...guitar, name: "guitar" }).expect(400);
    expect(taken.body.errors).toEqual({
      name: ["nameTaken"],
      color: ["colorTaken"],
      icon: ["iconTaken"],
    });
    // A colour of the six on the start is taken too.
    const plum = await add({
      ...guitar,
      name: "Naps",
      color: "plum",
      icon: "star",
    });
    expect(plum.body.errors).toEqual({ color: ["colorTaken"] });
    const bad = await add({ ...guitar, name: "A very long name" }).expect(400);
    expect(bad.body.errors.name).toEqual(["nameTooLong"]);

    await add({ ...guitar, name: "Family", color: "rose", icon: "people" });
    await add({ ...guitar, name: "Garden", color: "olive", icon: "sun" });
    await add({ ...guitar, name: "Games", color: "graphite", icon: "gamepad" });
    const full = await add({
      ...guitar,
      name: "More",
      color: "blue",
      icon: "car",
    });
    expect(full.body).toEqual({ error: "categoriesFull" });
  });

  it("changes a name, moves the entries on delete or deletes them too", async () => {
    const { id } = (await add(guitar)).body;
    await request(app)
      .patch(`/api/categories/${id}`)
      .send({ name: "Bass" })
      .expect(200);
    const entry = {
      date: "2027-01-01",
      category: id,
      name: "Scales",
      minutes: 20,
    };
    await request(app).post("/api/entries").send(entry).expect(201);
    expect(
      (await request(app).get(`/api/categories/${id}/count`)).body,
    ).toEqual({ entries: 1 });
    await request(app)
      .post("/api/saved")
      .send({ category: id, name: "Scales", minutes: 20 })
      .expect(201);

    await request(app).delete(`/api/categories/${id}?move=growth`).expect(204);
    const entries = (
      await request(app).get("/api/entries?from=2027-01-01&to=2027-01-01")
    ).body;
    expect(entries[0].category).toBe("growth");
    expect((await request(app).get("/api/saved")).body[0].category).toBe(
      "growth",
    );
    const settings = (await request(app).get("/api/settings")).body;
    expect(settings.order).not.toContain(id);

    const other = (await add(guitar)).body.id;
    await request(app)
      .post("/api/entries")
      .send({ ...entry, category: other })
      .expect(201);
    await request(app).delete(`/api/categories/${other}`).expect(204);
    const left = (
      await request(app).get("/api/entries?from=2027-01-01&to=2027-01-01")
    ).body;
    expect(left).toHaveLength(1);
    await request(app).delete(`/api/categories/${other}`).expect(404);
  });

  it("never deletes the last visible category", async () => {
    await request(app)
      .patch("/api/settings")
      .send({ hidden: ["work", "growth", "sport", "recovery", "chores"] });
    const res = await request(app).delete("/api/categories/sleep").expect(400);
    expect(res.body).toEqual({ error: "lastCategory" });
  });
});
