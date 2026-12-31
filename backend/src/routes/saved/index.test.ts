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
