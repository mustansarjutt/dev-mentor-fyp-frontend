import { defineConfig } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  testMatch: "snippets.spec.ts",
  workers: 1,
  timeout: 30_000,
  use: {
    baseURL: "http://127.0.0.1:3008",
    browserName: "chromium",
    channel: process.env.PLAYWRIGHT_CHANNEL,
    trace: "retain-on-failure",
  },
  webServer: [
    {
      command: "node tests/fixtures/snippet-api.mjs",
      url: "http://127.0.0.1:3909/health",
      reuseExistingServer: false,
    },
    {
      command: "npm run start -- --hostname 127.0.0.1 --port 3008",
      url: "http://127.0.0.1:3008",
      env: { API_URL: "http://127.0.0.1:3909" },
      reuseExistingServer: false,
    },
  ],
});
