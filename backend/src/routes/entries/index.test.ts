import { app } from "@root/app.js";
import request from "supertest";
import { describe, expect, it } from "vitest";

const range = "from=2026-01-01T00:00:00Z&to=2026-01-02T00:00:00Z";

const create = (body: object) => request(app).post("/api/entries").send(body);

const work = {
  activity: "Coding",
  category: "work",
  startedAt: "2026-01-01T09:00:00Z",
  endedAt: "2026-01-01T10:00:00Z",
};

describe("/api/entries", () => {
  it("creates and lists entries overlapping the range", async () => {
    await create(work).expect(201);
    await create({
      ...work,
      startedAt: "2025-12-31T23:30:00Z",
      endedAt: "2026-01-01T00:30:00Z",
    }).expect(201);
    await create({
      ...work,
      startedAt: "2026-01-02T09:00:00Z",
      endedAt: "2026-01-02T10:00:00Z",
    }).expect(201);

    const res = await request(app).get(`/api/entries?${range}`).expect(200);
    expect(res.body.map((e: { startedAt: string }) => e.startedAt)).toEqual([
      "2025-12-31T23:30:00.000Z",
      "2026-01-01T09:00:00.000Z",
    ]);
  });

  it("rejects invalid input with field errors", async () => {
    const res = await create({ ...work, activity: " " }).expect(400);
    expect(res.body.errors.activity).toEqual(["activityRequired"]);

    const reversed = await create({
      ...work,
      endedAt: "2026-01-01T08:00:00Z",
    }).expect(400);
    expect(reversed.body.errors.endedAt).toEqual(["endBeforeStart"]);

    await request(app).get("/api/entries").expect(400);
  });

  it("stops a running timer and refuses an end before the start", async () => {
    const { body } = await create({ ...work, endedAt: null }).expect(201);
    expect(body.endedAt).toBeNull();

    const early = await request(app)
      .patch(`/api/entries/${body.id}`)
      .send({ endedAt: "2026-01-01T08:00:00Z" })
      .expect(400);
    expect(early.body.errors.endedAt).toEqual(["endBeforeStart"]);

    const stopped = await request(app)
      .patch(`/api/entries/${body.id}`)
      .send({ endedAt: "2026-01-01T09:45:00Z" })
      .expect(200);
    expect(stopped.body.endedAt).toBe("2026-01-01T09:45:00.000Z");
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
      .send({ activity: "x" })
      .expect(404);
  });
});
