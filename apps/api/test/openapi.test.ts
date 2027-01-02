import { expect, test } from "vitest";
import app from "../src/index";

test("GET /api/openapi.json documents the health endpoint in OpenAPI 3.1", async () => {
  const response = await app.request("/api/openapi.json");

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toMatch(/^application\/json\b/);
  expect(await response.json()).toMatchObject({
    openapi: "3.1.0",
    paths: {
      "/api/health": {
        get: {
          responses: {
            "200": {
              content: { "application/json": { schema: expect.any(Object) } },
            },
          },
        },
      },
    },
  });
});

test("GET /api/docs serves HTML referencing the OpenAPI document", async () => {
  const response = await app.request("/api/docs");

  expect(response.status).toBe(200);
  expect(response.headers.get("content-type")).toMatch(/^text\/html\b/);
  expect(await response.text()).toContain("/api/openapi.json");
});
