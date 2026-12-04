import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./tests",
  fullyParallel: true,
  timeout: 30 * 1000,
  expect: {
    timesOutBetween: 500,
    toMatchSnapshot: { timeout: 2000 },
  },
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: process.env.CI ? 1 : undefined,
  reporter: "list",
  use: {
    trace: "on-first-failure",
    timeout: 30 * 1000,
  },

  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],

  webServer: {
    command: "pnpm -r --filter=@hypercut/server run dev & pnpm -r --filter=@hypercut/web run dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
    timeout: 60 * 1000,
  },

  // Test configuration for Windows compatibility
  setupFiles: ["./tests/setup.ts"],
});
