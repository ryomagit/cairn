import { createRoute, OpenAPIHono, z } from "@hono/zod-openapi";
import { Scalar } from "@scalar/hono-api-reference";

const app = new OpenAPIHono();

const healthResponseSchema = z.object({
  status: z.literal("ok"),
});

const healthRoute = createRoute({
  method: "get",
  path: "/api/health",
  responses: {
    200: {
      description: "API is healthy",
      content: {
        "application/json": {
          schema: healthResponseSchema,
        },
      },
    },
  },
});

app.openapi(healthRoute, (c) => {
  return c.json({ status: "ok" }, 200);
});

app.doc31("/api/openapi.json", {
  openapi: "3.1.0",
  info: {
    title: "Cairn API",
    version: "0.1.0",
  },
});

app.get("/api/docs", Scalar({ url: "/api/openapi.json" }));

export default app;
