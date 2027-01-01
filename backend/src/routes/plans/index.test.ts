import { app } from "@root/app.js";
import request from "supertest";
import { describe, expect, it } from "vitest";

const put = (body: object) => request(app).put("/api/plans").send(body);

describe("/api/plans", () => {
  it("starts with the default week template", async () => {
    const { body } = await request(app).get("/api/plans").expect(200);
    const of = (category: string) =>
      body.find((plan: { category: string }) => plan.category === category);
    expect(of("work")).toMatchObject({
      from: "2000-01-01",
      minutes: 480,
      days: [1, 2, 3, 4, 5],
    });
    expect(of("sport").days).toEqual([2, 4, 6, 7]);
    expect(body).toHaveLength(6);
  });

  it("adds a template from a day on and overwrites it on the same day", async () => {
    const change = { category: "sport", from: "2026-12-31", days: [6, 1] };
    await put({ ...change, minutes: 90 }).expect(200);
    const { body } = await put({ ...change, minutes: 120 }).expect(200);
    expect(body).toMatchObject({ minutes: 120, days: [1, 6] });

    const plans = (await request(app).get("/api/plans")).body.filter(
      (plan: { category: string }) => plan.category === "sport",
    );
    expect(plans.map((plan: { from: string }) => plan.from)).toEqual([
      "2000-01-01",
      "2026-12-31",
    ]);
  });

  it("rejects a bad plan with field errors", async () => {
    const res = await put({
      category: "naps",
      from: "31.12.2026",
      minutes: 24 * 60 + 60,
      days: [],
    }).expect(400);
    expect(res.body.errors).toEqual({
      category: ["categoryRequired"],
      from: ["invalidDate"],
      minutes: ["planInvalid"],
      days: ["planDaysInvalid"],
    });
    await put({
      category: "work",
      from: "2026-12-31",
      minutes: 60,
      days: [1, 1],
    }).expect(400);
  });
});
