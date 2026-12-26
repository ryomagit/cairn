import { expect, test } from "@playwright/test";

test("Web経由でAPIのヘルスチェックが通る", async ({ request }) => {
  const response = await request.get("/api/health");

  expect(response.status()).toBe(200);
  expect(await response.json()).toEqual({ status: "ok" });
});

test("トップページの初回HTMLにAPIの状態が表示される", async ({ page }) => {
  const response = await page.goto("/");

  expect(response?.status()).toBe(200);
  await expect(
    page.getByText("API Health Status: ok", { exact: true }),
  ).toBeVisible();
});
