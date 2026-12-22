import { defineConfig, devices } from '@playwright/test';

/**
 * Key customer flows at phone and desktop sizes. Needs the backend running with seeded demo data
 * (backend: `npm run db:seed -- --demo`) and a production build of this app (`npm run build`); the
 * server is started here unless one is already running on :3000.
 *
 * The flows place real orders and create customer accounts, so they refuse to run against anything
 * but localhost unless E2E_ALLOW_REMOTE=1 (a disposable staging database, never production).
 */
const baseURL = process.env.E2E_BASE_URL ?? 'http://localhost:3000';
const host = new URL(baseURL).hostname;
if (!['localhost', '127.0.0.1'].includes(host) && process.env.E2E_ALLOW_REMOTE !== '1') {
  throw new Error(
    `E2E flows create orders; refusing to run against ${host}. Set E2E_ALLOW_REMOTE=1 for a staging copy.`,
  );
}
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH;

export default defineConfig({
  testDir: 'tests/e2e',
  timeout: 90_000,
  expect: { timeout: 15_000 },
  // Flows share stock and the API's rate limits; one at a time keeps them predictable.
  workers: 1,
  retries: process.env.CI ? 1 : 0,
  reporter: process.env.CI ? 'github' : 'list',
  use: {
    baseURL,
    trace: 'retain-on-failure',
    launchOptions: executablePath ? { executablePath } : undefined,
  },
  projects: [
    { name: 'phone', use: { ...devices['Pixel 7'], viewport: { width: 375, height: 812 } } },
    {
      name: 'desktop',
      use: { ...devices['Desktop Chrome'], viewport: { width: 1280, height: 900 } },
    },
  ],
  webServer: {
    command: 'npm start',
    url: baseURL,
    reuseExistingServer: true,
    timeout: 120_000,
  },
});
