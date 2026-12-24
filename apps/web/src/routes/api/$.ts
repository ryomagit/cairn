import { env } from "cloudflare:workers";
import { createFileRoute } from "@tanstack/react-router";

export const Route = createFileRoute("/api/$")({
  server: {
    handlers: {
      GET: ({ request }) => env.API.fetch(request),
      POST: ({ request }) => env.API.fetch(request),
    },
  },
});
