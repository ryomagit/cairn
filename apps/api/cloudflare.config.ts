import { bindings, type CloudflareConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default {
  worker: {
    name: "cairn-api",
    entrypoint,
    compatibilityDate: "2026-12-16",
    observability: {
      enabled: true,
    },
    env: {
      DB: bindings.d1(),
    },
  },
} satisfies CloudflareConfig;
