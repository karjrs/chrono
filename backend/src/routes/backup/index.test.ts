import { app } from "@root/app.js";
import request from "supertest";
import { describe, expect, it } from "vitest";

const entry = {
  date: "2026-12-30",
  category: "work",
  name: "Report",
  minutes: 90,
};

describe("/api/backup", () => {
  it("saves everything and brings it back over other data", async () => {
    await request(app).post("/api/entries").send(entry).expect(201);
    await request(app)
      .post("/api/saved")
      .send({ category: "sport", name: "Run", minutes: 30 })
      .expect(201);
    await request(app).patch("/api/settings").send({ weekStart: 0 });
    const plan = { category: "sport", from: "2026-12-30", days: [1] };
    await request(app)
      .put("/api/plans")
      .send({ ...plan, minutes: 30 });
    const backup = (await request(app).get("/api/backup").expect(200)).body;
    expect(backup.version).toBe(1);

    await request(app).delete("/api/entries").expect(204);
    await request(app)
      .post("/api/entries")
      .send({ ...entry, name: "Other" })
      .expect(201);
    await request(app).patch("/api/settings").send({ weekStart: 1 });
    await request(app)
      .put("/api/plans")
      .send({ ...plan, minutes: 60 });

    const res = await request(app).put("/api/backup").send(backup).expect(200);
    expect(res.body).toEqual({ entries: 1 });
    const entries = await request(app)
      .get("/api/entries")
      .query({ from: "2026-12-30", to: "2026-12-30" });
    expect(entries.body).toEqual(backup.entries);
    expect((await request(app).get("/api/saved")).body).toEqual(backup.saved);
    expect((await request(app).get("/api/settings")).body.weekStart).toBe(0);
    expect(backup.categories).toHaveLength(6);
    const plans = (await request(app).get("/api/plans")).body;
    expect(plans).toHaveLength(7);
    expect(plans).toContainEqual(expect.objectContaining({ minutes: 30 }));
  });

  it("refuses a bad file and keeps the data", async () => {
    await request(app).post("/api/entries").send(entry).expect(201);
    const backup = (await request(app).get("/api/backup")).body;

    await request(app).put("/api/backup").send({ hello: 1 }).expect(400);
    await request(app)
      .put("/api/backup")
      .send({ ...backup, entries: [{ ...backup.entries[0], minutes: 0 }] })
      .expect(400);
    await request(app)
      .put("/api/backup")
      .send({ ...backup, entries: [backup.entries[0], backup.entries[0]] })
      .expect(400);
    const entries = await request(app)
      .get("/api/entries")
      .query({ from: "2026-12-30", to: "2026-12-30" });
    expect(entries.body).toHaveLength(1);
  });

  it("drops the plans of categories an old file without plans replaces", async () => {
    const backup = (await request(app).get("/api/backup")).body;
    const guitar = await request(app)
      .post("/api/categories")
      .send({
        name: "Guitar",
        icon: "music",
        color: "blue",
        minutes: 45,
        days: [1],
        from: "2027-01-01",
        entryType: "duration",
      })
      .expect(201);

    await request(app)
      .put("/api/backup")
      .send({ ...backup, plans: undefined })
      .expect(200);
    const plans = (await request(app).get("/api/plans")).body;
    expect(plans).toHaveLength(6);
    expect(plans).not.toContainEqual(
      expect.objectContaining({ category: guitar.body.id }),
    );
  });
});
