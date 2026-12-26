import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests/e2e",
  use: {
    baseURL: "http://127.0.0.1:5174",
    browserName: "chromium",
    javaScriptEnabled: false,
  },
  webServer: [
    {
      command:
        "pnpm --filter @cairn/api exec vite dev --host 127.0.0.1 --port 5173 --strictPort",
      url: "http://127.0.0.1:5173/api/health",
    },
    {
      command:
        "pnpm --filter @cairn/web exec vite dev --host 127.0.0.1 --port 5174 --strictPort",
      url: "http://127.0.0.1:5174/api/health",
    },
  ],
});
