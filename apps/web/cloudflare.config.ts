import type { CloudflareConfig } from "cf/config";

export default {
  worker: {
    name: "cairn-web",
    entrypoint: "@tanstack/react-start/server-entry",
    compatibilityDate: "2026-12-16",
    observability: {
      enabled: true,
    },
  },
} satisfies CloudflareConfig;
