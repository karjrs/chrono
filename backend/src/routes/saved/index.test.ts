import { app } from "@root/app.js";
import request from "supertest";
import { describe, expect, it } from "vitest";

const walk = { category: "recovery", name: "Walk", minutes: 45 };

describe("/api/saved", () => {
  it("creates, lists in order and deletes saved entries", async () => {
    const id = "6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b";
    await request(app)
      .post("/api/saved")
      .send({ ...walk, id })
      .expect(201);
    // Sent twice from the offline queue: no duplicate.
    await request(app)
      .post("/api/saved")
      .send({ ...walk, id })
      .expect(200);
    await request(app)
      .post("/api/saved")
      .send({ ...walk, name: "Run" })
      .expect(201);

    const list = await request(app).get("/api/saved").expect(200);
    expect(list.body.map((s: { name: string }) => s.name)).toEqual([
      "Walk",
      "Run",
    ]);

    await request(app).delete(`/api/saved/${id}`).expect(204);
    await request(app).delete(`/api/saved/${id}`).expect(404);
  });

  it("changes a routine and its place in the list", async () => {
    const first = (await request(app).post("/api/saved").send(walk)).body;
    const second = (
      await request(app)
        .post("/api/saved")
        .send({ ...walk, name: "Night", from: 1380, to: 420, minutes: 480 })
    ).body;
    expect([first.position, second.position]).toEqual([0, 1]);

    await request(app)
      .patch(`/api/saved/${first.id}`)
      .send({ position: 1, name: "Long walk" })
      .expect(200);
    await request(app)
      .patch(`/api/saved/${second.id}`)
      .send({ position: 0 })
      .expect(200);
    const list = await request(app).get("/api/saved");
    expect(list.body.map((s: { name: string }) => s.name)).toEqual([
      "Night",
      "Long walk",
    ]);

    await request(app)
      .patch(`/api/saved/${first.id}`)
      .send({ from: 60 })
      .expect(400);
    await request(app)
      .patch("/api/saved/6f1c2a7e-3b4d-4e5f-8a9b-0c1d2e3f4a5b")
      .send({ name: "Gone" })
      .expect(404);
  });

  it("rejects invalid input with field errors", async () => {
    const res = await request(app)
      .post("/api/saved")
      .send({ category: "naps", name: " ", minutes: 0 })
      .expect(400);
    expect(Object.keys(res.body.errors).sort()).toEqual([
      "category",
      "minutes",
      "name",
    ]);
  });
});

describe("/api/saved/fill", () => {
  const fill = (today: string, minute = 600) =>
    request(app).post("/api/saved/fill").send({ today, minute }).expect(200);
  const entriesOf = async (from: string, to: string) =>
    (await request(app).get(`/api/entries?from=${from}&to=${to}`)).body;

  it("adds the owed days once, never back, and keeps a deleted one away", async () => {
    // Weekdays only, on from Tuesday 29 December.
    await request(app)
      .post("/api/saved")
      .send({
        ...walk,
        auto: {
          days: [1, 2, 3, 4, 5],
          since: "2026-12-29",
          doneTo: "2026-12-28",
        },
      })
      .expect(201);

    // Tue 29 … Sat 2 January: four weekdays.
    expect((await fill("2027-01-02")).body).toEqual({ added: 4 });
    expect((await fill("2027-01-02")).body).toEqual({ added: 0 });
    const added = await entriesOf("2026-12-01", "2027-01-31");
    expect(added.map((e: { date: string }) => e.date)).toEqual([
      "2026-12-29",
      "2026-12-30",
      "2026-12-31",
      "2027-01-01",
    ]);
    expect(added[0].savedId).toBeTruthy();

    await request(app).delete(`/api/entries/${added[0].id}`).expect(204);
    await request(app)
      .patch(`/api/saved/${added[0].savedId}`)
      .send({ auto: { days: [2], since: "2026-12-29", doneTo: "2026-12-28" } })
      .expect(200);
    expect((await fill("2027-01-02")).body).toEqual({ added: 0 });
  });

  it("adds a from–to routine only after its end", async () => {
    await request(app)
      .post("/api/saved")
      .send({
        category: "sleep",
        name: "Night",
        minutes: 480,
        from: 1380,
        to: 420,
        auto: {
          days: [1, 2, 3, 4, 5, 6, 7],
          since: "2027-01-02",
          doneTo: "2027-01-01",
        },
      })
      .expect(201);
    expect((await fill("2027-01-02", 400)).body).toEqual({ added: 0 });
    expect((await fill("2027-01-02", 420)).body).toEqual({ added: 1 });
  });

  it("refuses a today the server has not reached", async () => {
    await request(app)
      .post("/api/saved/fill")
      .send({ today: "2099-01-01", minute: 600 })
      .expect(400);
  });
});
