import request from "supertest";
import { app } from "../src/app.js";

describe("health", () => {
  it("returns ok response", async () => {
    const response = await request(app).get("/health");
    expect(response.statusCode).toBe(200);
    expect(response.body.ok).toBe(true);
  });
});
