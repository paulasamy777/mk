import { defineConfig, devices } from "@playwright/test";

/**
 * End-to-end checks (ENG-10, UX-11, UX-13): no horizontal overflow at every supported width,
 * axe accessibility scan, and the main public user paths. Runs against a production build
 * with the mock API (NEXT_PUBLIC_USE_MOCK=true), so no backend is needed.
 *
 *   npx playwright install chromium   # once
 *   NEXT_PUBLIC_USE_MOCK=true npm run build && npm run test:e2e
 *   (PowerShell: $env:NEXT_PUBLIC_USE_MOCK="true"; npm run build; npm run test:e2e)
 *
 * Set PLAYWRIGHT_CHANNEL=chrome to use an installed Google Chrome instead of the bundled Chromium.
 */
const PORT = Number(process.env.PORT ?? 3100);

/** Test-only secret so the signed revalidate route can be exercised (never a real secret). */
export const E2E_REVALIDATE_SECRET = "e2e-only-revalidate-secret-0123456789";

export default defineConfig({
  testDir: "./e2e",
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? "github" : "list",
  use: {
    baseURL: `http://localhost:${PORT}`,
    trace: "retain-on-failure",
  },
  projects: [
    {
      name: "chromium",
      use: { ...devices["Desktop Chrome"], channel: process.env.PLAYWRIGHT_CHANNEL || undefined },
    },
  ],
  webServer: {
    command: `npx next start -p ${PORT}`,
    url: `http://localhost:${PORT}`,
    reuseExistingServer: !process.env.CI,
    env: { REVALIDATE_SECRET: E2E_REVALIDATE_SECRET },
    timeout: 120_000,
  },
});
