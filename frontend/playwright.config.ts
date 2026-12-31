import { defineConfig, devices } from "@playwright/test";

// Mobile first: run against a phone viewport.
export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  webServer: {
    command: "pnpm dev",
    url: "http://localhost:3000",
    reuseExistingServer: !process.env.CI,
  },
  use: {
    ...devices["Pixel 7"],
    baseURL: "http://localhost:3000",
    locale: "en-US",
    colorScheme: "light",
  },
});
