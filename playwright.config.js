import { defineConfig, devices } from '@playwright/test';

// Each test starts its own real server (see e2e/fixtures.js) in demo mode on a free port
// with a temporary DATA_DIR, so no models, keys, or paid services are used.
export default defineConfig({
  testDir: 'e2e',
  fullyParallel: true,
  forbidOnly: Boolean(process.env.CI),
  retries: process.env.CI ? 1 : 0,
  workers: process.env.CI ? 2 : undefined,
  timeout: 60_000,
  expect: { timeout: 15_000 },
  reporter: process.env.CI ? [['list'], ['html', { open: 'never' }]] : 'list',
  use: { trace: 'retain-on-failure' },
  projects: [
    { name: 'chromium-desktop', use: { ...devices['Desktop Chrome'] } },
    // Approximates iPhone Safari; real-device checks are still needed before release.
    { name: 'webkit-iphone', use: { ...devices['iPhone 16'] } },
  ],
});
