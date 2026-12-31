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
  });
});
