import { bindings, type CloudflareConfig } from "cf/config";
import * as entrypoint from "./src/index.ts" with { type: "cf-worker" };

export default {
  worker: {
    name: "cairn-api-dev",
    workersDev: false,
    previewUrls: false,
    entrypoint,
    compatibilityDate: "2026-12-16",
    observability: {
      enabled: true,
    },
    env: {
      DB: bindings.d1({ id: "c2296adb-2d91-46c9-945b-65800448a57a" }),
    },
  },
} satisfies CloudflareConfig;
