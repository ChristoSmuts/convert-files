import { defineConfig, devices } from "@playwright/test";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  workers: 1,
  reporter: "list",
  timeout: 120_000,
  use: {
    // Astro `base` config means the site is served under /convert-files/.
    baseURL: "http://localhost:4321/convert-files/",
    trace: "on-first-retry",
  },
  webServer: {
    command: "bun run preview",
    url: "http://localhost:4321/convert-files/",
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"] },
    },
  ],
});
