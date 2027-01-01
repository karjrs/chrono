import { app } from "@root/app.js";
import request from "supertest";
import { describe, expect, it } from "vitest";

const create = (body: object) => request(app).post("/api/entries").send(body);

const work = {
  date: "2026-01-01",
  category: "work",
  name: "Coding",
  minutes: 90,
};

describe("/api/entries", () => {
  it("creates and lists the entries of a date range", async () => {
    const { body } = await create(work).expect(201);
    expect(body).toMatchObject({ ...work, note: "" });
    await create({ ...work, date: "2025-12-31" }).expect(201);
    await create({ ...work, date: "2026-01-02" }).expect(201);

    const day = await request(app)
      .get("/api/entries?from=2026-01-01&to=2026-01-01")
      .expect(200);
    expect(day.body.map((e: { date: string }) => e.date)).toEqual([
      "2026-01-01",
    ]);

    const span = await request(app)
      .get("/api/entries?from=2026-01-01&to=2026-01-02")
      .expect(200);
    expect(span.body).toHaveLength(2);
  });

  it("keeps an id picked by the phone and ignores the same request twice", async () => {
    const id = "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
    await create({ ...work, id }).expect(201);
    const again = await create({ ...work, id, name: "Changed" }).expect(200);
    expect(again.body).toMatchObject({ id, name: "Coding" });

    const day = await request(app)
      .get("/api/entries?from=2026-01-01&to=2026-01-01")
      .expect(200);
    expect(day.body).toHaveLength(1);
  });

  it("hides a deleted entry and brings it back in its place on undo", async () => {
    const first = await create(work).expect(201);
    await create({ ...work, name: "Later" }).expect(201);
    await request(app).delete(`/api/entries/${first.body.id}`).expect(204);
    const hidden = await request(app)
      .get("/api/entries?from=2026-01-01&to=2026-01-01")
      .expect(200);
    expect(hidden.body.map((e: { name: string }) => e.name)).toEqual(["Later"]);

    await create({
      ...work,
      id: first.body.id,
      createdAt: first.body.createdAt,
    }).expect(200);

    const day = await request(app)
      .get("/api/entries?from=2026-01-01&to=2026-01-01")
      .expect(200);
    expect(day.body.map((e: { name: string }) => e.name)).toEqual([
      "Coding",
      "Later",
    ]);
  });

  it("keeps a from–to entry once, on its end day", async () => {
    const night = {
      ...work,
      category: "sleep",
      minutes: 480,
      from: 1380,
      to: 420,
    };
    const { body } = await create(night).expect(201);
    expect(body).toMatchObject({ from: 1380, to: 420, date: "2026-01-01" });
    expect((await create(work).expect(201)).body).toMatchObject({
      from: null,
      to: null,
    });

    const day = await create({ ...night, to: 1380, minutes: 1440 }).expect(201);
    expect(day.body).toMatchObject({ from: 1380, to: 1380 });
    await create({ ...night, to: undefined }).expect(400);
    await create({ ...night, from: 1440 }).expect(400);
  });

  it("rejects invalid input with field errors", async () => {
    const res = await create({
      ...work,
      name: " ",
      category: "naps",
      minutes: 0,
      date: "2026-01-01T09:00:00Z",
    }).expect(400);
    expect(res.body.errors).toEqual({
      name: ["nameRequired"],
      category: ["categoryRequired"],
      minutes: ["durationRequired"],
      date: ["invalidDate"],
    });

    const long = await create({ ...work, minutes: 24 * 60 + 1 }).expect(400);
    expect(long.body.errors.minutes).toEqual(["durationTooLong"]);
    await create({ ...work, minutes: 24 * 60 }).expect(201);

    await request(app).get("/api/entries").expect(400);
    await request(app)
      .get("/api/entries?from=2026-01-02&to=2026-01-01")
      .expect(400);
  });

  it("updates an entry, moving it to another day", async () => {
    const { body } = await create(work).expect(201);
    const moved = await request(app)
      .patch(`/api/entries/${body.id}`)
      .send({ date: "2026-01-03", minutes: 30, note: "late" })
      .expect(200);
    expect(moved.body).toMatchObject({
      date: "2026-01-03",
      minutes: 30,
      note: "late",
    });
    await request(app)
      .patch(`/api/entries/${body.id}`)
      .send({ minutes: 0 })
      .expect(400);
  });

  it("deletes an entry, 404 when missing", async () => {
    const { body } = await create(work).expect(201);
    await request(app).delete(`/api/entries/${body.id}`).expect(204);
    const missing = await request(app)
      .delete(`/api/entries/${body.id}`)
      .expect(404);
    expect(missing.body).toEqual({ error: "entryNotFound" });
    await request(app)
      .patch(`/api/entries/${body.id}`)
      .send({ name: "x" })
      .expect(404);
  });
});
