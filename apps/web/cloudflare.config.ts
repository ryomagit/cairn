import type { CloudflareConfig } from "cf/config";
import { bindings } from "cf/config";

export default {
  worker: {
    name: "cairn-web",
    entrypoint: "@tanstack/react-start/server-entry",
    compatibilityDate: "2026-12-16",
    observability: {
      enabled: true,
    },
    env: {
      API: bindings.worker({ worker: "cairn-api" }),
    },
  },
} satisfies CloudflareConfig;
