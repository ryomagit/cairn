import { expect, test } from "vitest";
import app from "../src/index";

test("GET /api/health returns ok", async () => {
  const response = await app.request("/api/health");

  expect(response.status).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});
