import { defineConfig, devices } from "@playwright/test";

const reuseLocalServer = !process.env.CI;

export default defineConfig({
  testDir: "./tests",
  use: {
    baseURL: "http://localhost:5173",
    trace: "on-first-retry",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
  webServer: [
    {
      name: "API",
      command: "pnpm --filter @hypercut/server run build && node apps/server/dist/index.js",
      url: "http://127.0.0.1:8787/health",
      timeout: 60000,
      reuseExistingServer: reuseLocalServer,
      stdout: "ignore",
      stderr: "pipe",
    },
    {
      name: "Web",
      command: "pnpm --filter web run dev",
      url: "http://127.0.0.1:5173",
      timeout: 60000,
      reuseExistingServer: reuseLocalServer,
      stdout: "ignore",
      stderr: "pipe",
    },
  ],
});
